<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    // Show the login page
    public function create()
    {
        return Inertia::render('Login');
    }

    public function store(Request $request)
    {
        Log::info($request->boolean('remember'));
  

        // Miniaml login validattion
        $credintials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        try {
             // Attempt login with remember option
            if (Auth::attempt($credintials, $request->boolean('remember')))
            {
                $user = Auth::user();

                if ($user->hasRole('super_admin')) {
                    return redirect()->route('dashboard');
                } else if ($user->hasRole('admin')) {
                    return redirect()->route('home');
                } else if ($user->hasRole('staff')) {
                    return redirect()->route('orders.index');
                } else {
                    return redirect()->route('login')->with('error', 'Unauthorized access');
                }
            }
        } catch (ModelNotFoundException $e) {
            return redirect()->intended('login')->with('error', 'Invalid email or password');
        }

        return redirect()->back()->withErrors([
            'email' => 'Invalid email or password',
        ]);
    }

    // Logout the user
    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('login');
    }
}
