<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Models\Menu;
use App\Models\User;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Http\Resources\ItemResource;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{

    // Show the list of orders
    public function index(Request $request)
    {
        $filter = $request->query('filter');
        $search = $request->query('query');
        $role   = auth()->user()->getRoleNames()->first();

        $orders = Order::with([
                'createdBy:id,name',
                'staff:id,name',
                'orderItems.item:id,name'
            ])
            ->when($role === 'staff', fn($q) => $q->where('staff_id', auth()->id()))
            ->when($role === 'admin', fn($q) => $q->where('created_by', auth()->id()));

            // Filtering logic
            if ($filter === 'Date' && $search) {
                $orders->whereDate('created_at', date('Y-m-d', strtotime($search)));
            } elseif ($filter === 'Member ID' && $search) {
                $orders->where('member_id', (int) $search);
            } elseif ($filter === 'Admin Name' && $search) {
                $orders->whereHas('createdBy', function ($q) use ($search) {
                    $q->role('admin')
                    ->where('name', 'LIKE', "%{$search}%");
                });
            } elseif ($filter === 'Staff Name' && $search) {
                $orders->whereHas('staff', function ($q) use ($search) {
                    $q->role('staff')
                    ->where('name', 'LIKE', "%{$search}%");
                });
            }

            $orders = $orders->latest()->paginate(10)->appends($request->query());

            return inertia('Orders/Orders', [
                'orders' => $orders
            ]);
    }


    // Show the form to create a new order
    public function create(Request $request)
    {
        $filterQuery = $request->query('menu');

        $searchQuery = $request->query('search');
        $orderId = $request->query('order_id');

        // Fetch all items for the order creation form
           // Fetch menus for the home page
        $menus = Menu::all();

        // Fetch the latest 5 items based on the query
        $newItems = Item::baseQuery($filterQuery, $searchQuery)
            ->latest()
            ->take(5)
            ->get();
        
        // Fetch all items
        $items = Item::baseQuery($filterQuery, $searchQuery)
            ->paginate(10);

        // Fetch all staff
        $staffs = User::role('staff')->get(['id', 'name']);

        // Fetch order
        // $order = Order::select('id', 'staff_id', 'mobile_number', 'payment_method', 'total', 'date')
        //         ->with([
        //             'staff:id,name',
        //             'orderItems:id,order_id,item_id,quantity,price,total',
        //             'orderItems.item:id,name,selling_price'
        //         ]);

        return inertia('Orders/AddOrder', [
            'menus' => $menus,
            'newItems' => ItemResource::collection($newItems),
            'items' => ItemResource::collection($items),
            'staffs' => $staffs,
        ]);
    }

    // Store a new order
    public function store(Request $request)
    {
        try {
            $createdBy = auth()->id();

            // Validate request
            $validatedData = $request->validate([
                'member_id' => 'nullable|string|max:20|exists:members,member_id',
                'staff_id'       => 'required|exists:users,id',
                'payment_method'  => 'required|string|in:cash,bkash,nagad,rocket,other',
                'items'          => 'required|array|min:1',
                'items.*.id'     => 'required|exists:items,id',
                'items.*.quantity'=> 'required|integer|min:1',
            ]);
            
            $order = DB::transaction(function () use ($validatedData) {
                // Preload all item prices to avoid N+1 query
                $itemIds = collect($validatedData['items'])->pluck('id');
                $items = Item::whereIn('id', $itemIds)->get(['id', 'selling_price', 'cost_price'])->keyBy('id');

                // Create order first (total will be calculated later)
                $order = Order::create([
                    'created_by'     => auth()->id(),
                    'staff_id'       => $validatedData['staff_id'],
                    'member_id'      => $validatedData['member_id'],
                    'payment_method' => $validatedData['payment_method'],
                    'total'          => 0, // temp, update after items inserted
                ]);

                // Build order items array and calculate total
                $orderTotal = 0;
                $itemsData = collect($validatedData['items'])->map(function ($item) use (&$orderTotal, $items, $order) {
                    $costPrice = $items[$item['id']]->cost_price;
                    $sellingPrice = $items[$item['id']]->selling_price;
                    $quantity = $item['quantity'];
                    $total = $sellingPrice * $quantity;

                    $orderTotal += $total;

                    return [
                        'order_id'      => $order->id,
                        'item_id'       => $item['id'],
                        'quantity'      => $quantity,
                        'selling_price' => $sellingPrice,
                        'total'         => $total,
                        'profit'        => $total - ($costPrice * $quantity),
                        'created_at'    => now(),
                        'updated_at'    => now(),
                    ];
                })->toArray();

                // Bulk insert order items
                OrderItem::insert($itemsData);

                // Update order total
                $order->update(['total' => $orderTotal]);

                return $order;
            });

            return back()->with([
                'success' => 'Order created successfully',
                'order_id' => $order->id,
            ]);

        } catch (ValidationException $e) {
            Log::error('Order Validation Error: ' . $e->getMessage());
            return back()->withErrors(['error' => 'Validation error occurred while creating order.']);
        } catch (QueryException $e) {
            Log::error('Order Database Error: ' . $e->getMessage());
            return back()->withErrors(['error' => 'Database error occurred while creating order.']);
        } catch (\Exception $e) {
            Log::error('Order Creation Error: ' . $e->getMessage());
            return back()->withErrors(['error' => 'An unexpected error occurred while creating order.']);

        }
    }

    // Show a specific order
    public function show($id)
    {
        $order = Order::with(['orderItems.item:id,name', 'orderItems:id,order_id,item_id,quantity,selling_price,total', 'createdBy:id,name', 'staff:id,name'])->findOrFail($id);

        return inertia('Orders/OrderDetails', [
            'order' => $order
        ]);
    }

    // Edit an existing order
    public function edit($id)
    {
        $order = Order::select('id', 'staff_id', 'payment_method', 'total')
                ->with([
                    'staff:id,name',
                    'orderItems:id,order_id,item_id,quantity,total',
                    'orderItems.item:id,name,cost_price,selling_price'
                ])
                ->findOrFail($id);


        return inertia('Orders/EditOrder', [
            'order' => $order,
        ]);
    }

    // Update an existing order
    public function update(Request $request, $id)
    {
        try {
            $order = Order::findOrFail($id);

            // Validate request
            $validatedData = $request->validate([
                'staff_id'       => 'required|exists:users,id',
                'payment_method'  => 'required|string|in:cash,bkash,nagad,rocket,other',
                'items'          => 'required|array|min:1',
                'items.*.id'     => 'required|exists:items,id',
                'items.*.quantity'=> 'required|integer|min:1',
            ]);

            DB::transaction(function () use ($validatedData, $order) {
                // Preload all item prices to avoid N+1 query
                $itemIds = collect($validatedData['items'])->pluck('id');
                $items = Item::whereIn('id', $itemIds)->pluck('selling_price', 'id');

                // Update order details
                $order->update([
                    'staff_id'        => $validatedData['staff_id'],
                    'mobile_number'   => $validatedData['mobile_number'],
                    'payment_method'  => $validatedData['payment_method'],
                    'total'           => 0, // temp, update after items inserted
                ]);

                // Clear existing order items
                $order->orderItems()->delete();

                // Build order items array and calculate total
                $orderTotal = 0;
                $itemsData = collect($validatedData['items'])->map(function ($item) use (&$orderTotal, $items) {
                    $price = $items[$item['id']];
                    $quantity = $item['quantity'];
                    $total = $price * $quantity;

                    $orderTotal += $total;

                    return [
                        'item_id'    => $item['id'],
                        'quantity'   => $quantity,
                        'price'      => $price,
                        'total'      => $total,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                })->toArray();

                // Bulk insert new order items
                $order->orderItems()->createMany($itemsData);

                // Update order total
                $order->update(['total' => $orderTotal]);
            });

            return redirect()->route('orders.index')->with('success', 'Order updated successfully');

        } catch (ValidationException $e) {
            Log::error('Order Validation Error: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Validation error occurred while updating order.')->withInput();
        } catch (QueryException $e) {
            Log::error('Order Database Error: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Database error occurred while updating order.');
        } catch (\Exception $e) {
            Log::error('Order Update Error: ' . $e->getMessage());
            return redirect()->back()->with('error', 'An unexpected error occurred while updating order.');
        }
    }

    // Delete an order
    public function destroy($id)
    {
        try {
            $order = Order::findOrFail($id);
            $order->delete();

            return redirect()->route('orders.index')->with('success', 'Order deleted successfully');
        } catch (\Exception $e) {
            Log::error('Order Deletion Error: ' . $e->getMessage());
            return redirect()->back()->with('error', 'An unexpected error occurred while deleting the order.');
        }
    
    }

    // print receipt
    public function orderReceipt($id)
    {
        try {
             $order = Order::with([
                'orderItems:id,order_id,item_id,quantity,selling_price,total',
                'orderItems.item:id,name'
                ])->findOrFail($id);

            return inertia('Orders/OrderReceipt', [
                'order' => $order
            ]);
        } catch (\Exception $e) {
            Log::error('Order Print Receipt Error: ' . $e->getMessage());
            return redirect()->back()->with('error', 'An unexpected error occurred while printing the receipt.');
        }
    }
}