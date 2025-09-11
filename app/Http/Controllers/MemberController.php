<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Member;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MemberController extends Controller
{
    // Display list of members
    public function index()
    {
        try {
            // Fetch members
            $members = Member::paginate(10);

            return inertia('Members/Index', ['members' => $members]);

        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to load members: ' . $e->getMessage());
        }

    }

    // Show add member form
    public function create()
    {
        return inertia('Members/AddMember');
    }

        // Store new user
    public function store(Request $request)
    {
        try {
            Log::info('Storing new member', $request->all());
            // Validate the request data
            $data = $request->validate([
                'member_id' => ['required', 'integer', 'unique:members,member_id'],
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'unique:members,email'],
                'mobile_number' => ['required', 'string', 'unique:members,mobile_number'],
                'address' => ['required', 'string'],
            ]);

            // Create member
            $member = Member::create([
                'member_id' => $data['member_id'],
                'name' => $data['name'],
                'email' => $data['email'],
                'mobile_number' => $data['mobile_number'],
                'address' => $data['address'],
            ]);

            return redirect()->route('members.index')->with('success', 'Member added successfully.');

        } catch (ValidationException $e) {
            // Handle validation errors
            return redirect()->back()->with('error', 'Validation Error');
        } catch (QueryException $e) {
            // Handle database insert errors
            return redirect()->back()->with('error', 'Database Error');
        } catch (\Exception $e) {
            // Handle any other exceptions
            Log::error('Error storing member: ' . $e->getMessage());
            return redirect()->back()->with('error', 'An error occurred');
        }
    }

    // Show edit member form
    public function edit($id)
    {
        try {
            $member = Member::findOrFail($id);
            return inertia('Members/EditMember', ['member' => $member]);
        } catch (ModelNotFoundException $e) {
            return redirect()->back()->with('error', 'Member not found');
        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to load member: ' . $e->getMessage());
        }
    }

    // Update member
    public function update(Request $request, $id)
    {
        try {
            // Find the member
            $member = Member::findOrFail($id);

            // Validate the request data
            $data = $request->validate([
                'member_id' => ['required', 'integer', 'unique:members,member_id,' . $member->id],
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'unique:members,email,' . $member->id],
                'mobile_number' => ['required', 'string', 'unique:members,mobile_number,' . $member->id],
                'address' => ['required', 'string'],
            ]);

            // Update member
            $member->update($data);

            return redirect()->route('members.index')->with('success', 'Member updated successfully.');

        } catch (ValidationException $e) {
            // Handle validation errors
            return redirect()->back()->with('error', 'Validation Error');
        } catch (QueryException $e) {
            // Handle database update errors
            return redirect()->back()->with('error', 'Database Error');
        } catch (\Exception $e) {
            // Handle any other exceptions
            Log::error('Error updating member: ' . $e->getMessage());
            return redirect()->back()->with('error', 'An error occurred');
        }
    }

    // Delete member
    public function destroy($id)
    {
        try {
            $member = Member::findOrFail($id);
            $member->delete();
            return redirect()->route('members.index')->with('success', 'Member deleted successfully.');
        } catch (ModelNotFoundException $e) {
            return redirect()->back()->with('error', 'Member not found');
        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to delete member: ' . $e->getMessage());
        }
    }

    // Display orders for a specific member
    public function memberOrders($mobile_number)
    {
        try {
            $member = Member::where('mobile_number', $mobile_number)->firstOrFail();
            $orders = Order::where('mobile_number', $member->mobile_number)
                      ->with(['orderItems:id,order_id,item_id,quantity,selling_price,total', 'orderItems.item:id,name'])
                      ->get();
                      
            return inertia('Members/MemberOrders', ['orders' => $orders]);
        } catch (ModelNotFoundException $e) {
            return redirect()->back()->with('error', 'Member not found');
        } catch (Exception $e) {
            return redirect()->back()->with('error', 'Failed to load member orders: ' . $e->getMessage());
        }
    }
}