<?php

namespace App\Http\Controllers;

use Illuminate\Support\Str;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class SettingController extends Controller
{
    // Display settings page
    public function settings()
    {
        return inertia('Settings');
    }

    // Update user profile
    public function updateProfile(Request $request)
    {
       try {
           $data = $request->validate([
               'name' => ['required', 'string', 'max:255'],
               'email' => [
                    'required', 
                    'email', 
                    'max:255', 
                    Rule::unique('users', 'email')->ignore($request->user()->id)
                ],
               'mobile_number' => [
                    'required', 
                    'string', 
                    'min:11', 
                    'max:11', 
                    Rule::unique('users', 'mobile_number')->ignore($request->user()->id)
                ],
               'address' => ['required', 'string', 'max:255'],
           ]);

           // Update the user's profile information
           $request->user()->update($data);

           return redirect()->back()->with('success', 'Profile updated successfully.');
       } catch (ValidationException $e) {
           return redirect()->back()->with('error', $e->validator->errors()->first());
       } catch (ModelNotFoundException $e) {
           return redirect()->back()->with('error', 'User not found.');
       } catch (\Exception $e) {
           return redirect()->back()->with('error', 'Failed to update profile.');
       }
    }

    // Update user password
    public function updatePassword(Request $request)
    {
        try {
            $data = $request->validate([
                'password' => ['required', 'string', 'min:8', 'confirmed'],
            ]);

            $user = $request->user();
            
            // Update the user's password
            $user->update([
                'password' => Hash::make($data['password']),
                'remember_token' => Str::random(60)
            ]);
            
            // Logout other devices
            Auth::logoutOtherDevices($data['password']);

            // Re-login current user and issue a fresh "remember me" cookie
            Auth::login($user, true);

            return redirect()->back()->with('success', 'Password updated successfully.');
        } catch (ValidationException $e) {
            return redirect()->back()->with('error', $e->validator->errors()->first());
        } catch (ModelNotFoundException $e) {
            return redirect()->back()->with('error', 'User not found.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to update password.');
        }
    }
}