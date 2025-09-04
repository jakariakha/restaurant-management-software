<?php

namespace App\Http\Controllers;

use Exception;
use App\Models\User;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Artisan;
use Spatie\Permission\Models\Permission;
use Illuminate\Validation\ValidationException;

class InstallController extends Controller
{
    //
    public function index()
    {
        return inertia('Install/Index');
    }

    public function store(Request $request)
    {
        try {
            // Validate input
            $request->validate([
                'app_name' => 'required|string',
                'admin_name' => 'required|string',
                'admin_email' => 'required|email',
                'admin_mobile' => 'required|string',
                'admin_address' => 'required|string',
                'admin_password' => 'required|string|min:6',
                'db_host' => 'required|string',
                'db_name' => 'required|string',
                'db_user' => 'required|string',
                'db_pass' => 'nullable|string',
            ]);
            
        $envPath = base_path('.env');

        // Read existing .env or create if missing
        $envLines = file_exists($envPath)
            ? file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES)
            : [];

        // Installer values to update
        $installerData = [
            'APP_NAME' => $request->app_name,
            'APP_KEY' => 'base64:' . base64_encode(random_bytes(32)),
            'APP_DEBUG' => 'false',
            'APP_URL' => $request->app_url,
            'DB_CONNECTION' => 'mysql',
            'DB_HOST' => $request->db_host,
            'DB_PORT' => '3306',
            'DB_DATABASE' => $request->db_name,
            'DB_USERNAME' => $request->db_user,
            'DB_PASSWORD' => $request->db_pass,
        ];

        // Update existing keys or append new ones
        foreach ($installerData as $key => $value) {
            $found = false;
            foreach ($envLines as $index => $line) {
                if (str_starts_with($line, $key . '=')) {
                    if ($key === 'APP_NAME') {
                        // Wrap APP_NAME value in quotes if it contains spaces
                        $value = '"' . str_replace('"', '\"', $value) . '"';
                    }
                    $envLines[$index] = "{$key}={$value}";
                    $found = true;
                    break;
                }
            }
            if (!$found) {
                $envLines[] = "{$key}={$value}";
            }
        }

        // Write back to .env
        file_put_contents($envPath, implode("\n", $envLines) . "\n");

        // Generate app key
        Artisan::call('key:generate');

        // Test DB connection
        config([
            'database.connections.mysql.host' => $request->db_host,
            'database.connections.mysql.database' => $request->db_name,
            'database.connections.mysql.username' => $request->db_user,
            'database.connections.mysql.password' => $request->db_pass,
        ]);

        // Run migrations
        Artisan::call('migrate', ['--force' => true]);

         // Create roles
        $adminRole = Role::create(['name' => 'super_admin']);

        // ---- ITEM PERMISSIONS ----
        Permission::create(['name' => 'create_item']);
        Permission::create(['name' => 'view_item']);
        Permission::create(['name' => 'update_item']);
        Permission::create(['name' => 'delete_item']);

        // ---- ORDER PERMISSIONS ----
        Permission::create(['name' => 'create_order']);
        Permission::create(['name' => 'view_order']);
        Permission::create(['name' => 'update_order']);
        Permission::create(['name' => 'delete_order']);

        // ---- STAFF PERMISSIONS ----
        Permission::create(['name' => 'create_staff']);
        Permission::create(['name' => 'view_staff']);
        Permission::create(['name' => 'update_staff']);
        Permission::create(['name' => 'delete_staff']);

        // Assign permissions to roles
        $adminRole->givePermissionTo(Permission::all());
        
        // Create admin
        $adminUser = User::create([
            'name' => 'Admin',
            'email' => $request->admin_email,
            'mobile_number' => $request->admin_mobile,
            'address' => $request->admin_address,
            'password' => bcrypt($request->admin_password),
        ]);

        // Assign role to user
        $adminUser->assignRole($adminRole);

        Log::info('Admin user created with email: ' . $request->admin_email);
        // Lock installer
        file_put_contents(storage_path('installed'), date('Y-m-d H:i:s'));

        return redirect('/login')->with('success', 'Application installed successfully!');
        
        } catch (ValidationException $e) {
            return back()->withErrors($e->errors())->withInput();
        } catch (Exception $e) {
            return back()->withErrors(['error' => $e->getMessage()])->withInput();
        }
    }
}
