<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use Illuminate\Http\Request;

class ExpenseController extends Controller
{
    // Show the list of expenses
    public function index()
    {
        $expenses = Expense::cursorPaginate(10);
        return inertia('Expenses/Expenses', [
            'expenses' => $expenses
        ]);
    }

    // Show the form to create a new expense
    public function create()
    {
        return inertia('Expenses/AddExpense');
    }

    // Store a new expense
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'amount' => 'required|numeric',
            'date' => 'required|date',
        ]);

        Expense::create($request->all());

        return redirect()->route('expenses.index')->with('success', 'Expense created successfully.');
    }

    // Show the form to edit an existing expense
    public function edit($id)
    {
        $expense = Expense::findOrFail($id);
        return inertia('Expenses/EditExpense', [
            'expense' => $expense
        ]);
    }

    // Update an existing expense
    public function update(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'amount' => 'required|numeric',
            'date' => 'required|date',
        ]);
        $expense = Expense::findOrFail($id);
        $expense->update($request->all());

        return redirect()->route('expenses.index')->with('success', 'Expense updated successfully.');
    }

    // Delete an expense
    public function destroy($id)
    {
        $expense = Expense::findOrFail($id);
        $expense->delete();

        return redirect()->route('expenses.index')->with('success', 'Expense deleted successfully.');
    }
}