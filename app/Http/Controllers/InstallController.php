<?php

namespace App\Http\Controllers;

use Exception;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Artisan;
use Spatie\Permission\Models\Permission;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Validation\ValidationException;

class InstallController extends Controller
{
    public function index()
    {
        // Prevent re-installation
        if (File::exists(storage_path('app/installed.lock'))) {
            return redirect('/login')->with('error', 'Application already installed.');
        }

        return inertia('Install/Index');
    }

    public function store(Request $request)
    {
        try {
            // Prevent re-installation
            if (File::exists(storage_path('app/installed.lock'))) {
                return redirect('/login')->with('error', 'Application already installed.');
            }
            $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'required|string|max:255',
                'mobile' => 'required|string|max:255',
                'address' => 'required|string|max:255',
                'password' => 'required|string|min:8|confirmed',
            ]);

            // Check DB connection (using .env config)
            DB::connection()->getPdo();


            // Run SQL from exported schema.sql file
            // $sqlFile = storage_path('app/schema.sql');
            // if (!File::exists($sqlFile)) {
            //     return redirect()->back()->with('error', 'schema.sql file not found.');
            // }

            // $sql = File::get($sqlFile);
            // DB::unprepared($sql);

            Artisan::call('migrate:fresh', ['--force' => true]);

            // Create roles
            $superAdminRole = Role::create(['name' => 'super_admin']);
            $adminRole = Role::create(['name' => 'admin']);
            $staffRole = Role::create(['name' => 'staff']);

            //ITEM PERMISSIONS
            Permission::create(['name' => 'create_item']);
            Permission::create(['name' => 'view_item']);
            Permission::create(['name' => 'update_item']);
            Permission::create(['name' => 'delete_item']);

            //ORDER PERMISSIONS
            Permission::create(['name' => 'create_order']);
            Permission::create(['name' => 'view_order']);
            Permission::create(['name' => 'update_order']);
            Permission::create(['name' => 'delete_order']);

            //STAFF PERMISSIONS
            Permission::create(['name' => 'create_staff']);
            Permission::create(['name' => 'view_staff']);
            Permission::create(['name' => 'update_staff']);
            Permission::create(['name' => 'delete_staff']);

            // Assign permissions to roles
            $superAdminRole->givePermissionTo(Permission::all());

            // Create a default admin user
            $superAdminUser = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'mobile_number' => $request->mobile,
                'address' => $request->address,
                'password' => bcrypt($request->password),
            ]);

            // Assign role to user
            $superAdminUser->assignRole($superAdminRole);

            // Lock the installer
            File::put(storage_path('app/installed.lock'), now());
            
            Artisan::call('config:clear');
            Artisan::call('cache:clear');
            Artisan::call('route:clear');
            Artisan::call('view:clear');
            Artisan::call('optimize:clear');

            return redirect('/login');
        } catch (ValidationException $e) {
            return redirect()->back()->with('error', 'Installation failed: ' . $e->getMessage());
        } catch (Exception $e) {
            Log::error('Installation error: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Installation failed: ' . $e->getMessage());
        }
    }
}
