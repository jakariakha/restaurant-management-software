<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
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
                'current_password' => ['required', 'string'],
                'new_password' => ['required', 'string', 'min:8', 'confirmed'],
            ]);

            // Check if the current password is correct
            if (!Hash::check($data['current_password'], $request->user()->password)) {
                return redirect()->back()->with('error', 'Current password is incorrect.');
            }

            // Update the user's password
            $request->user()->update(['password' => Hash::make($data['new_password'])]);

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