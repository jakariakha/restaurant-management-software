<?php

namespace App\Http\Controllers;

use App\Models\Menu;
use Illuminate\Http\Request;
use Exception;

class MenuController extends Controller
{
    // Show the list of menus
    public function index()
    {
        try {
            // Fetch all menus
            $menus = Menu::paginate(10);
            
            return inertia('Menus/Menus', [
                'menus' => $menus,
            ]);
        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to load menus: ' . $e->getMessage());
        }
    }

    // Show add menu form
    public function create()
    {
        try {
            return inertia('Menus/AddMenu');
        } catch (Exception $e) {
            return redirect()->route('menus.index')->with('error', 'Failed to load add menu form: ' . $e->getMessage());
        }
    }

    // Store new menu
    public function store(Request $request)
    {
        try {
            // Validate the request data
            $request->validate([
                'name' => 'required|string|max:255|unique:menus,name',
            ]);

            // Create the menu
            $menu = Menu::create($request->only('name'));

            return redirect()->route('menus.index')->with('success', 'Menu created successfully.');
        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to create menu: ' . $e->getMessage());
        }
    }

    // Show edit menu form
    public function edit($id)
    {
        try {
            // Find the menu by ID
            $menu = Menu::findOrFail($id);

            return inertia('Menus/EditMenu', [
                'menu' => $menu,
            ]);
        } catch (Exception $e) {
            return redirect()->route('menus.index')->with('error', 'Failed to load menu for editing: ' . $e->getMessage());
        }
    }

    // Update the menu
    public function update(Request $request, $id)
    {
        try {
            // Validate the request data
            $request->validate([
                'name' => 'required|string|max:255|unique:menus,name,' . $id,
            ]);

            // Find the menu by ID
            $menu = Menu::findOrFail($id);

            // Update the menu
            $menu->update($request->only('name'));

            return redirect()->route('menus.index')->with('success', 'Menu updated successfully.');
        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to update menu: ' . $e->getMessage());
        }
    }

    // Delete the menu
    public function destroy($id)
    {
        try {
            // Find the menu by ID
            $menu = Menu::findOrFail($id);
            
            // Check if menu has related items
            if ($menu->items()->count() > 0) {
                return redirect()->back()->with('error', 'Cannot delete menu because it has associated items.');
            }
            
            // Delete the menu
            $menu->delete();

            return redirect()->route('menus.index')->with('success', 'Menu deleted successfully.');
        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to delete menu: ' . $e->getMessage());
        }
    }
}