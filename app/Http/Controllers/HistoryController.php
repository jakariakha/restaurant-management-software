<?php

namespace App\Http\Controllers;

use App\Models\History;
use Illuminate\Http\Request;

class HistoryController extends Controller
{
    // Display history
    public function index(Request $request)
    {
        $user = $request->query('user');

        $histories = History::with(['user:id,name'])
            ->when($user, function ($query, $user) {
                $query->whereHas('user', function ($q) use ($user) {
                    $q->where('name', 'like', "%{$user}%");
                });
            })
            ->latest()
            ->cursorPaginate(10);

        return inertia('Histories', [
            'histories' => $histories
        ]);
    }

    // Delete a history record
    public function destroy($id)
    {
        try {
            $history = History::findOrFail($id);
            $history->delete();
            return redirect()->back()->with('success', 'History record deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to delete history record.');
        }
    }
}