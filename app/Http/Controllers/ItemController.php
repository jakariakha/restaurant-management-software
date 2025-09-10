<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Models\Menu;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Http\Resources\ItemResource;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;

class ItemController extends Controller
{
    // Display list of items
    public function index(Request $request)
    {
        $query = $request->query('menu');
        // Fetch all items with their related menu and category
        $items = Item::baseQuery($query)
            ->paginate(10);

        return inertia('Items/Items', [
            'items' => ItemResource::collection($items),
        ]);
    }
    
    // Show add item form
    public function create()
    {
        // Fetch menus and categories for the form
        $menus = Menu::all();
        $categories = Category::all();

        return inertia('Items/AddItem', [
            'menus' => $menus,
            'categories' => $categories,
        ]);
    }

    // Store new item
    public function store(Request $request)
    {
        try {
            // Validate the request data
            $request->validate([
                'name' => 'required|string|max:255',
                'image' => 'nullable|image|max:5048',
                'menu_id' => 'required|exists:menus,id',
                'category_id' => 'required|exists:categories,id',
                'cost_price' => 'required|numeric|min:0',
                'selling_price' => 'required|numeric|min:0',
                'quantity' => 'required|integer|min:0',
                'description' => 'nullable|string|max:1000',
            ]);

            // Prepare the data for item creation
            $itemData = $request->only([
                'name',
                'menu_id',
                'category_id',
                'cost_price',
                'selling_price',
                'quantity',
                'description',
            ]);

            // Handle image upload if provided
            if ($request->hasFile('image')) {
                $image = $request->file('image');
                $filename = time() . '_' . $image->getClientOriginalName();
                $destinationPath = public_path('images/items');
                
                // Create folder if not exists
                if (!file_exists($destinationPath)) {
                    mkdir($destinationPath, 0755, true);
                }

                $image->move($destinationPath, $filename);

                $itemData['image'] = 'images/items/' . $filename; // Save relative path
            } else {
                $itemData['image'] = null;
            }

            Log::info('Item data:', $itemData);

            // Create the item
            Item::create($itemData);

            return redirect()->route('items.index')->with('success', 'Item added successfully.');

        } catch (ValidationException $e) {
            // Handle validation errors
            Log::error('Validation Errors: ' . $e->getMessage());

            return redirect()->back()->with('error', $e->validator->errors()->first());
        } catch (QueryException $e) {
            // Handle database insert errors
            Log::error('Database Insert Errors: ' . $e->getMessage());
            
            return redirect()->back()->with('error', 'Failed to add item. Please try again.');
        } catch (\Exception $e) {
            // Handle any other exceptions
            Log::error('Item Creation Errors: ' . $e->getMessage());

            return redirect()->back()->with('error', 'Failed to add item. Please try again.');
        }
        
    }

    // Show edit item form
    public function edit($id)
    {
        // Fetch menus and categories for the form
        $menus = Menu::all();
        $categories = Category::all();

        $item = Item::with(['menu', 'category'])->findOrFail($id);

        return inertia('Items/EditItem', [
            'item' => $item,
            'menus' => $menus,
            'categories' => $categories,
        ]);
    }
    
    // Update item
    public function update(Request $request, $id)
    {

        try {
            // $user = Auth::user();
            // if ($user->cannot('update_item', Item::class)) {
            //     return redirect()->back()->with('error', 'You do not have permission to update items.');
            // }
            // Validate the request data
            $request->validate([
                'name' => 'required|string|max:255',
                'image' => 'nullable|image|max:5048',
                'menu_id' => 'required|exists:menus,id',
                'category_id' => 'required|exists:categories,id',
                'cost_price' => 'required|numeric|min:0',
                'selling_price' => 'required|numeric|min:0',
                'quantity' => 'required|integer|min:0',
                'description' => 'nullable|string|max:1000',
            ]);

            $item = Item::findOrFail($id);

            // Prepare the data for item creation
            $item->fill($request->only([
                'name',
                'menu_id',
                'category_id',
                'cost_price',
                'selling_price',
                'quantity',
                'description',
            ]));

             // Update image if new file uploaded
            if ($request->hasFile('image')) {
                // Delete old image if exists
                if ($item->image && file_exists(public_path($item->image))) {
                    unlink(public_path($item->image));
                }

                $image = $request->file('image');
                $filename = time() . '_' . $image->getClientOriginalName();
                $destinationPath = public_path('images/items');

                // Move new image
                $image->move($destinationPath, $filename);

                // Save relative path to DB
                $item->image = 'images/items/' . $filename;
            }

            // Save the item
            $item->save();

            return redirect()->route('items.index')->with('success', 'Item updated successfully.');

        } catch (ValidationException $e) {
            // Handle validation errors
            Log::error('Validation Errors: ' . $e->getMessage());

            return redirect()->back()->with('error', $e->validator->errors()->first());
        } catch (QueryException $e) {
            // Handle database update errors
            Log::error('Database Update Errors: ' . $e->getMessage());
            
            return redirect()->back()->with('error', 'Failed to update item. Please try again.');
        } catch (\Exception $e) {
            // Handle any other exceptions
            Log::error('Item Update Errors: ' . $e->getMessage());

            return redirect()->back()->with('error', 'Failed to update item. Please try again.');
        }
    }

    // Delete item
    public function destroy($id)
    {
        Log::info('Attempting to delete item with ID: ' . $id);
        try {
            $item = Item::findOrFail($id);

            if ($item->orderItems()->count() > 0) {
                return redirect()->back()->with('error', 'Cannot delete item because it has associated orders.');
            }
            
            $item->delete();

            return redirect()->route('items.index')->with('success', 'Item deleted successfully.');
        } catch (\Exception $e) {
            Log::error('Item Deletion Errors: ' . $e->getMessage());

            return redirect()->back()->with('error', 'Failed to delete item. Please try again.');
        }
    
    }
}