<?php

namespace App\Http\Controllers;

use App\Models\Stock;
use Illuminate\Http\Request;

class StockController extends Controller
{
    //
    public function index()
    {
        try {
            $stocks = Stock::latest()->paginate(10);
            return inertia('Stocks/Stocks', [
                'stocks' => $stocks
            ]);
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to load stocks.');
        }
    }

    public function create()
    {
        try {
            return inertia('Stocks/AddStock');
        } catch (\Exception $e) {
            return redirect()->route('stocks.index')->with('error', 'Failed to load add stock form.');
        }
    }

    // Store a new stock
    public function store(Request $request)
    {
        try {
            $request->validate([
                'name' => 'required|string|max:255|unique:stocks,name',
                'price' => 'required|numeric|min:0',
                'quantity' => 'required|string|max:255',
                'description' => 'nullable|string',
            ]);

            Stock::create($request->all());

            return redirect()->route('stocks.index')->with('success', 'Stock created successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to create stock.');
        }
    }

    // Show edit stock form
    public function edit($id)
    {
        try {
            $stock = Stock::findOrFail($id);
            return inertia('Stocks/EditStock', [
                'stock' => $stock,
            ]);
        } catch (\Exception $e) {
            return redirect()->route('stocks.index')->with('error', 'Failed to load edit stock form.');
        }
    }

    // Update an existing stock
    public function update(Request $request, $id)
    {
       try {
         $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'quantity' => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        $stock = Stock::findOrFail($id);
        $stock->update($request->all());

        return redirect()->route('stocks.index')->with('success', 'Stock updated successfully.');
       } catch (\Exception $e) {
           return redirect()->route('stocks.index')->with('error', 'Failed to update stock.');
       }
    }
    
    // Delete a stock
    public function destroy($id)
    {
        try {
            $stock = Stock::findOrFail($id);
            $stock->delete();
            return redirect()->back()->with('success', 'Stock deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to delete stock.');
        }
    }
}