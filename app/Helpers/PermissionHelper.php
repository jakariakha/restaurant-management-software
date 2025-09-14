<?php

use Illuminate\Support\Facades\Auth;

if (!function_exists('getAccessibleRoutes')) {
    function getAccessibleRoutes()
    {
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
        return collect($permissions)
            ->flatMap(fn($perm) => $permissionRoutes[$perm] ?? [])
            ->unique()
            ->values()
            ->toArray();
        }
}