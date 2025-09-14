<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;

class AuthController extends Controller
{
    // Show the login page
    public function create()
    {
        return inertia('Auth/Login');
    }

    // Handle the login request
    public function store(Request $request)
    {
        // Minimal login validation
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        try {
             // Attempt login with remember option
            if (Auth::attempt($credentials, $request->boolean('remember')))
            {
                $request->session()->regenerate();
                $user = Auth::user();

                // Map permissions to routes
                 $permissionRoutes = [
                    'create_item' => ['items.create'],
                    'view_item'   => ['items.index'],
                    'update_item' => ['items.edit', 'items.update'],
                    'delete_item' => ['items.destroy'],

                    'create_order' => ['home'], // Assuming 'home' is the order creation page
                    'view_order'   => ['orders.index'],
                    'update_order' => ['orders.edit', 'orders.update'],
                    'delete_order' => ['orders.destroy'],

                    'create_staff' => ['users.create'],
                    'view_staff'   => ['users.index'],
                    'update_staff' => ['users.edit', 'users.update'],
                    'delete_staff' => ['users.destroy'],
                ];

                // Get all user permissions
                $permissions = $user->getAllPermissions()->pluck('name')->toArray();

                // Determine accessible routes based on permissions
                $accessibleRoutes = collect($permissions)
                    ->flatMap(fn($perm) => $permissionRoutes[$perm] ?? [])
                    ->unique()
                    ->values()
                    ->toArray();
                
                // If super admin, redirect to dashboard
                if ($user->hasRole('super_admin')) {
                    return redirect()->route('dashboard');
                }

                 // Redirect to the first accessible route or logout if none
                if (!empty($accessibleRoutes)) {
                    return redirect()->route($accessibleRoutes[0]);
                }

                // No permissions found, logout and redirect to login with error
                auth()->logout();
                return redirect()->route('login')->with('error', 'Unauthorized access');
            }
        } catch (ModelNotFoundException $e) {
            return redirect()->intended('login')->with('error', 'Invalid email or password');
        }

        return redirect()->back()->with(['error' => 'Invalid email or password']);
    }

    // Logout the user
    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('login');
    }

    // Show forgot password form
    public function forgotPasswordForm()
    {
        return inertia('Auth/ForgotPasswordForm');
    }

    // Handle sending reset password link email
    public function sendResetLinkEmail(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        try {
             // Send reset link
            $status = Password::sendResetLink(
                $request->only('email')
            );

            return $status === Password::RESET_LINK_SENT
                ? back()->with('success', 'Reset link sent to your email.')
                : back()->with('error',__($status));
        } catch (\Exception $e) {
            return back()->with('error', 'Failed to send reset link. Please try again later.');
        }
    }

    // Show reset password form
    public function resetPasswordForm(Request $request)
    {
        // Check token is exists
        $user = User::where('email', $request->email)->first();
        if (!$user || !Password::broker()->tokenExists($user, $request->token)) {
            return redirect()->route('login')->with('error', 'Invalid token');
        }

        return inertia('Auth/ResetPasswordForm', ['token' => $request->token]);
    }

    // Handle resetting the password
    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string|min:8|confirmed',
            'token' => 'required'
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function($user) use ($request) {
                $user->password = $request->password;
                $user->setRememberToken(\Str::random(60));
                $user->save();

                Password::deleteToken($user);
            }
        );

        return $status === Password::PASSWORD_RESET
            ? redirect()->route('login')->with('success', __($status))
            : back()->with('error', __($status));        
    }
}
