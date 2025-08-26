<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class RolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create roles
        $adminRole = Role::create(['name' => 'super_admin']);
        $managerRole = Role::create(['name' => 'admin']);
        $staffRole = Role::create(['name' => 'staff']);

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
        $adminRole->givePermissionTo(Permission::all()); // admin gets all permissions

         // 4. Create a default admin user (optional)
        $adminUser = User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'mobile_number' => '1234567890',
            'address' => '123 Admin St, Admin City',
            'password' => bcrypt('password123'),
        ]);

        // Assign role to user
        $adminUser->assignRole($adminRole);
    }
}
