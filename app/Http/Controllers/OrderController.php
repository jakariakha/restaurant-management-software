<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Models\Menu;
use App\Models\User;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Resources\ItemResource;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    // Show the list of orders
    public function index(Request $request)
    {
        $memberId = $request->query('member_id');
        $adminName = $request->query('admin_name');
        $staffName = $request->query('staff_name');
        $date = $request->query('date');
        $orderId = $request->query('order_number');
        $customerMobile = $request->query('customer_mobile');

        $role = auth()->user()->getRoleNames()->first();

        $orders = Order::with([
                'createdBy:id,name',
                'staff:id,name',
                'orderItems.item:id,name'
            ])
            ->when($role === 'staff', fn($q) => $q->where('staff_id', auth()->id()))
            ->when($role === 'admin', fn($q) => $q->where('created_by', auth()->id()));

            // Filtering logic
            if ($date) {
                $orders->whereDate('created_at', date('Y-m-d', strtotime($date)));
            } elseif ($memberId) {
                $orders->where('member_id', (int) $memberId);
            } elseif ($adminName) {
                $orders->whereHas('createdBy', function ($q) use ($adminName) {
                    $q->role('admin')
                    ->where('name', 'LIKE', "%{$adminName}%");
                });
            } elseif ($staffName) {
                $orders->whereHas('staff', function ($q) use ($staffName) {
                    $q->role('staff')
                    ->where('name', 'LIKE', "%{$staffName}%");
                });
            } elseif ($orderId) {
                $orders->where('id', (int) $orderId);
            } elseif ($customerMobile) {
                $orders->where('customer_mobile', 'LIKE', "%{$customerMobile}%");
            }

            $orders = $orders->latest()->cursorPaginate(10)->appends($request->query());

            return inertia('Orders/Orders', [
                'orders' => $orders
            ]);
    }

    // Store a new order
    public function store(Request $request)
    {
        try {
            // Validate request
            $validatedData = $request->validate([
                'customer_mobile' => 'nullable|string|min:11|max:11',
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

                // Lock the selected items for update to prevent race conditions
                $items = Item::whereIn('id', $itemIds)
                            ->lockForUpdate()
                            ->get(['id', 'selling_price', 'cost_price', 'quantity'])
                            ->keyBy('id');

                // Create order first (total will be calculated later)
                $order = Order::create([
                    'customer_mobile'  => $validatedData['customer_mobile'] ?? null,
                    'member_id'      => $validatedData['member_id'] ?? null,
                    'created_by'     => auth()->id(),
                    'staff_id'       => $validatedData['staff_id'],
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

                    // Update item stock
                    if ($items[$item['id']]->quantity < $quantity) {
                        throw new \Exception("Insufficient stock for item ID {$item['id']}");
                    }

                    $items[$item['id']]->decrement('quantity', $quantity);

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
            // Handle validation errors
            return redirect()->back()->with('error', $e->validator->errors()->first());
        } catch (QueryException $e) {
            return back()->with('error', 'Database error occurred while creating order.');
        } catch (\Exception $e) {
            return back()->with('error', 'An unexpected error occurred while creating order.');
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

    // Show order receipt
    public function receipt($id)
    {
        $order = Order::with(['orderItems.item:id,name', 'orderItems:id,order_id,item_id,quantity,selling_price,total', 'createdBy:id,name', 'staff:id,name'])->findOrFail($id);

        return inertia('Orders/OrderReceipt', [
            'order' => $order
        ]);
    }

    // Edit an existing order
    public function edit($id)
    {
        $order = Order::select('id', 'customer_mobile', 'member_id', 'staff_id', 'payment_method', 'total')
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
                'customer_mobile' => 'nullable|string|min:11|max:11',
                'payment_method'  => 'required|string|in:cash,bkash,nagad,rocket,others',
                'order_items'          => 'required|array|min:1',
                'order_items.*.id'     => 'required|exists:order_items,id',
                'order_items.*.item_id'     => 'required|exists:items,id',
                'order_items.*.quantity'=> 'required|integer|min:1',
            ]);

            DB::transaction(function () use ($validatedData, $order) {
                // Preload all item prices
                $itemIds = collect($validatedData['order_items'])->pluck('item_id');
                $items = Item::whereIn('id', $itemIds)->pluck('selling_price', 'id');

                // Update order info
                $order->update([
                    'customer_mobile' => $validatedData['customer_mobile'] ?? null,
                    'payment_method'  => $validatedData['payment_method'],
                ]);

                $orderTotal = 0;

                foreach ($validatedData['order_items'] as $item) {
                    $price = $items[$item['item_id']];
                    $quantity = $item['quantity'];
                    $total = $price * $quantity;

                    $orderTotal += $total;

                    if (isset($item['id'])) {
                        // Update existing pivot row
                        $orderItem = $order->orderItems()->find($item['id']);
                        if ($orderItem) {
                            $orderItem->update([
                                'quantity' => $quantity,
                                'total'    => $total,
                            ]);
                        }
                    } else {
                        // Create new pivot row
                        $order->orderItems()->create([
                            'quantity' => $quantity,
                            'total'    => $total,
                        ]);
                    }
                }

                // Update order total
                $order->update(['total' => $orderTotal]);
            });
        return redirect()->route('orders.index')->with('success', 'Order updated successfully');
        } catch (ValidationException $e) {
            return redirect()->back()->with('error', 'Validation error occurred while updating order.')->withInput();
        } catch (QueryException $e) {
            return redirect()->back()->with('error', 'Database error occurred while updating order.');
        } catch (\Exception $e) {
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
            return redirect()->back()->with('error', 'An unexpected error occurred while deleting the order.');
        }
    }
}