import { Link, useForm } from "@inertiajs/react";
import MainLayout from "../Layouts/MainLayout";

export default function EditOrder({ order }) {
  console.log(order);
  const { data, setData, processing } = useForm({
    mobile_number: order.mobile_number,
    payment_method: order.payment_method,
    status: order.status,
    order_items: order.order_items.map((i) => ({
      id: i.id,
      item_id: i.item.id,
      name: i.item.name, // Add name here
      quantity: i.quantity,
      price: i.item.selling_price,
      total: i.total,
    })),
  });

  // Remove item from order
  const removeFromCart = (id) => {
    setData({
      ...data,
      order_items: data.order_items.filter((item) => item.id !== id),
    });
  };

  // Update item quantity
  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id);
    } else {
      setData({
        ...data,
        order_items: data.order_items.map((item) =>
          item.id === id ? { ...item, quantity } : item
        ),
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Submitting order:', data);
    // put(`/orders/${order.id}`);
  };

  // Calculate total
  const total = data.order_items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto bg-white shadow-xl rounded-xl p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-2 mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Edit Order #{order.id}</h2>
        <span className="text-gray-500">{order.date}</span>
      </div>

      {/* Staff & Customer Info */}
      <div className="grid grid-cols-1 sm:gap-cols-2 gap-4 text-gray-700">
        <div>
          <span className="font-semibold">Customer Mobile:</span>
          <input
            type="text"
            value={data.mobile_number}
            onChange={(e) => setData("mobile_number", e.target.value)}
            className="ml-2 border rounded px-2 py-1 w-full"
          />
        </div>
        <div>
          <span className="font-semibold">Payment:</span>
          <select
            value={data.payment_method}
            onChange={(e) => setData("payment_method", e.target.value)}
            className="ml-2 border rounded px-2 py-1 w-full"
          >
            <option value="cash">Cash</option>
            <option value="bkash">Bkash</option>
            <option value="nagad">Nagad</option>
            <option value="rocket">Rocket</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <span className="font-semibold">Staff:</span> {order.staff.name}
        </div>
      </div>

      <div>
          <span className="font-semibold">Search Item</span>
          <input
            type="text"
            className="ml-2 border rounded px-2 py-1 w-full"
            placeholder="Search by item name"
          />
        </div>

      {/* Order Items Table */}
      <div className="space-y-3 overflow-x-auto">
        {data.order_items.map((item) => (
          <div key={item.id} className="bg-gray-50 rounded-lg p-3">
            <h3 className="font-semibold text-gray-900 text-sm mb-1">{item.name}</h3>
            <p className="text-xs text-gray-600 mb-2">৳{item.price} each</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center bg-white rounded border">
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-l text-sm"
                >
                  -
                </button>
                <span className="px-2 py-1 text-xs font-medium">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="w-7 h-7 flex items-center justify-center text-white bg-[#6B7DFF] hover:bg-[#8297ff] rounded-r text-sm"
                >
                  +
                </button>
              </div>
              <div className="text-right">
                <p className="font-semibold text-sm">৳{item.price * item.quantity}</p>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className="text-red-500 text-xs hover:text-red-700 font-medium"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="flex flex-col md:flex-row justify-between items-center mt-4 space-y-4 md:space-y-0 md:space-x-4">
        <div className="text-gray-800 font-bold text-lg">Total: ৳{total}</div>
        <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4 w-full md:w-auto">
          <Link
            href="/orders"
            className="flex justify-center items-center p-3 w-full md:w-40 text-white rounded-md bg-gray-400 hover:bg-gray-500 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={processing}
            className="w-full md:w-40 p-3 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white rounded-lg hover:shadow-lg hover:scale-105 transition-all font-medium"
          >
            {processing ? "Updating..." : "Update"}
          </button>
        </div>
      </div>
    </form>
  );
}

EditOrder.layout = (page) => <MainLayout title="Edit Order">{page}</MainLayout>;
