<?php

namespace App\Http\Controllers;

use Exception;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Artisan;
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

            // Create .env if missing
            if (!file_exists(base_path('.env'))) {
                copy(base_path('.env.example'), base_path('.env'));
            }

            
        // Write .env
        $envContent = "
        APP_NAME={$request->app_name}
        APP_ENV=production
        APP_KEY=
        DB_CONNECTION=mysql
        DB_HOST={$request->db_host}
        DB_PORT=3306
        DB_DATABASE={$request->db_name}
        DB_USERNAME={$request->db_user}
        DB_PASSWORD={$request->db_pass}
        ";

        File::put(base_path('.env'), $envContent);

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

        // Create admin
        User::create([
            'name' => 'Admin',
            'email' => $request->admin_email,
            'password' => bcrypt($request->admin_password),
            'role' => 'admin',
        ]);

        // Lock installer
        File::put(storage_path('installed'), now());

        return redirect('/login')->with('success', 'Application installed successfully!');
        
        } catch (ValidationException $e) {
            return back()->withErrors($e->errors())->withInput();
        } catch (Exception $e) {
            return back()->withErrors(['error' => $e->getMessage()])->withInput();
        }
    }
}
