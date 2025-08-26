<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Exception;

class CategoryController extends Controller
{
    // Display list of categories
    public function index()
    {   
        try {
            // Fetch all categories
            $categories = Category::paginate(10);

            return inertia('Categories/Categories', [
                'categories' => $categories,
            ]);
        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to load categories: ' . $e->getMessage());
        }
    }

    // Show add category form
    public function create()
    {
        try {
            return inertia('Categories/AddCategory');
        } catch (Exception $e) {
            return redirect()->route('categories.index')->with('error', 'Failed to load add category form: ' . $e->getMessage());
        }
    }

    // Store new category
    public function store(Request $request)
    {
        try {
            // Validate the request data
            $request->validate([
                'name' => 'required|string|max:255|unique:categories,name',
            ]);

            // Create the category
            $category = Category::create($request->only('name'));

            return redirect()->route('categories.index')->with('success', 'Category created successfully.');
        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to create category: ' . $e->getMessage());
        }
    }

    // Show edit category form
    public function edit($id)
    {
        try {
            // Find the category by ID
            $category = Category::findOrFail($id);

            return inertia('Categories/EditCategory', [
                'category' => $category,
            ]);
        } catch (Exception $e) {
            return redirect()->route('categories.index')->with('error', 'Failed to load category for editing: ' . $e->getMessage());
        }
    }

    // Update the category
    public function update(Request $request, $id)
    {
        try {
            // Validate the request data
            $request->validate([
                'name' => 'required|string|max:255|unique:categories,name,' . $id,
            ]);

            // Find the category by ID
            $category = Category::findOrFail($id);

            // Update the category
            $category->update($request->only('name'));

            return redirect()->route('categories.index')->with('success', 'Category updated successfully.');
        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to update category: ' . $e->getMessage());
        }
    }

    // Delete the category
    public function destroy($id)
    {
        try {
            // Find the category by ID
            $category = Category::findOrFail($id);
            
            // Check if category has related items
            if ($category->items()->count() > 0) {
                return redirect()->back()->with('error', 'Cannot delete category because it has associated items.');
            }

            // Delete the category
            $category->delete();

            return redirect()->route('categories.index')->with('success', 'Category deleted successfully.');
        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to delete category: ' . $e->getMessage());
        }
    }
}