<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class UserController extends Controller
{
    // Display list of users
    public function index()
    {
        try {
            $user = auth()->user();
            // Fetch users with their roles and permissions
            $users = User::with(['roles', 'permissions'])
                ->whereHas('roles', function ($query) {
                    $query->whereIn('name', ['admin', 'staff']); 
                })
                ->when($user->hasRole('admin'), function ($query) use ($user) {
                    $query->whereHas('roles', function ($q) {
                        $q->where('name', 'staff');
                    });
                })
                ->paginate(10);
            
            return inertia('Users/Users', ['users' => $users]);
            
        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to load users: ' . $e->getMessage());
        }
    }
    
    // Show add user form
    public function create()
    {
        return inertia('Users/AddUser');
    }

    // Store new user
    public function store(Request $request)
    {
        try {
            Log::info($request->all());
            // Validate the request data
            $data = $request->validate([
                'first_name' => ['required', 'string', 'max:255'],
                'last_name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'unique:users,email'],
                'mobile_number' => ['required', 'string', 'unique:users,mobile_number'],
                'address' => ['required', 'string'],
                'password' => ['required', 'string', 'min:8', 'max:16'],
                'role' => ['required', 'array'],
                'permissions' => ['required', 'array'],
            ]);

            // Create user
            $user = User::create([
                'name' => $data['first_name'] . ' ' . $data['last_name'],
                'email' => $data['email'],
                'mobile_number' => $data['mobile_number'],
                'address' => $data['address'],
                'password' => bcrypt($data['password']),
            ]);

            // Assign role to user
            $role = $data['role']['admin'] ? 'admin' : 'staff';
            $user->assignRole($role);

            // Assign permissions to user
            $permissions = [];
            foreach ($data['permissions'] as $module => $actions) {
                foreach ($actions as $action => $allowed) {
                    if ($allowed) {
                        $permissions[] = $action . '_' . $module;
                    }
                }
            }

            $user->givePermissionTo($permissions);

        return redirect()->route('users.index')->with('success', 'User added successfully.');

        } catch (ValidationException $e) {
            // Handle validation errors
            Log::error('Validation Errors: ' . $e->getMessage());

            return redirect()->back()->with('error', $e->validator->errors()->first());
        } catch (QueryException $e) {
            // Handle database insert errors
            Log::error('Database Insert Errors: ' . $e->getMessage());
            
            return redirect()->back()->with('error', $e->getMessage()->first());
        } catch (\Exception $e) {
            // Handle any other exceptions
            Log::error('User Creation Errors: ' . $e->getMessage());

            return redirect()->back()->with('error', $e->getMessage()->first());
        }
    }

    // Show edit user form
    public function edit($id)
    {
        Log::info("Editing user with ID: $id");
        try {
            // Fetch user by ID with roles and permissions
            $user = User::with(['roles:id,name', 'permissions:id,name'])->findOrFail($id);

            Log::info("User found: " . $user);

            return inertia('Users/EditUser', ['user' => $user]);
        } catch (ModelNotFoundException $e) {
            return redirect()->back()->with('error', 'User not found.');
        } catch (\Exception $e) {
            Log::error('User Edit Errors: ' . $e->getMessage());

            return redirect()->back()->with('error', 'Failed to load user: ' . $e->getMessage());
        }
    }

    public function update(Request $request, $id)
    {
        try {
            Log::info($request->all());
            // Validate the request data
            $data = $request->validate([
                'name' => ['required', 'string', 'max:255'],
                'email' => [
                    'required',
                    'email',
                    Rule::unique('users', 'email')->ignore($id),
                ],
                'mobile_number' => [
                    'required',
                    'string',
                    'min:11',
                    'max:11',
                    Rule::unique('users', 'mobile_number')->ignore($id),
                ],
                'address' => ['required', 'string'],
                'password' => ['nullable', 'string', 'min:8', 'max:16'],
                'role' => ['required', 'array'],
                'permissions' => ['required', 'array'],
            ]);

            // Fetch user by ID
            $user = User::findOrFail($id);

            // Update user details
            $user->name = $data['name'];
            $user->email = $data['email'];
            $user->mobile_number = $data['mobile_number'];
            $user->address = $data['address'];

            if (!empty($data['password'])) {
                $user->password = bcrypt($data['password']);
            }

            // Save user
            $user->save();

            // Update role
            $role = $data['role']['admin'] ? 'admin' : 'staff';
            $user->syncRoles([$role]);

            // Update permissions
            $permissions = [];
            foreach ($data['permissions'] as $module => $actions) {
                foreach ($actions as $action => $allowed) {
                    if ($allowed) {
                        $permissions[] = $action . '_' . $module;
                    }
                }
            }

            $user->syncPermissions($permissions);

            return redirect()->route('users.index')->with('success', 'User updated successfully.');

        } catch (ValidationException $e) {
            Log::error('Validation Errors: ' . $e->getMessage());

            return redirect()->back()->with('error', $e->validator->errors()->first());
        } catch (QueryException $e) {
            Log::error('Database Update Errors: ' . $e->getMessage());

            return redirect()->back()->with('error', 'Failed to update user. Please try again.');
        } catch (\Exception $e) {
            Log::error('User Update Errors: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Failed to update user. Please try again.');
        }
    }

    // Delete user
    public function destroy($id)
    {
        Log::info('Attempting to delete user with ID: ' . $id);
        try {
            $user = User::findOrFail($id);
            $user->delete();
            return redirect()->route('users.index')->with('success', 'User deleted successfully.');
        } catch (ModelNotFoundException $e) {
            Log::error('User Not Found: ' . $e->getMessage());
            return redirect()->back()->with('error', 'User not found.');
        } catch (\Exception $e) {
            Log::error('User Deletion Errors: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Failed to delete user. Please try again.');
        }
    }

}