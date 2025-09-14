import { Link, useForm } from "@inertiajs/react";
import MainLayout from "../Layouts/MainLayout";

export default function EditOrder({ order }) {
  // Form data: only send what backend needs
  const { data, setData, put, processing } = useForm({
    customer_mobile: order.customer_mobile,
    payment_method: order.payment_method,
    order_items: order.order_items.map((i) => ({
      id: i.id,              // pivot row id
      item_id: i.item.id,    // product id
      quantity: i.quantity,  // editable
    })),
  });

  // Update item quantity
  const updateQuantity = (id, quantity) => {
      setData({
        ...data,
        order_items: data.order_items.map((item) =>
          item.id === id ? { ...item, quantity } : item
        ),
      });
  };

  // Submit updated order
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(data);
    put(`/orders/${order.id}`);
  };

  // Calculate total using original item prices
  const total = data.order_items.reduce((sum, oi) => {
    const original = order.order_items.find((o) => o.id === oi.id);
    return sum + (original?.item.selling_price || 0) * oi.quantity;
  }, 0);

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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-700">
        <div>
          <span className="font-semibold">Customer Mobile:</span>
          <input
            type="text"
            value={data.customer_mobile || ''}
            onChange={(e) => setData("customer_mobile", e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 bg-gray-50 rounded-md mb-4"
          />
        </div>
        <div>
          <span className="font-semibold">Payment:</span>
          <select
            value={data.payment_method}
            onChange={(e) => setData("payment_method", e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 bg-gray-50 rounded-md mb-4"
          >
            <option value="cash">Cash</option>
            <option value="bkash">Bkash</option>
            <option value="nagad">Nagad</option>
            <option value="rocket">Rocket</option>
            <option value="others">Others</option>
          </select>
        </div>
        <div>
          <span className="font-semibold">Staff:</span> {order.staff.name}
        </div>
      </div>

      {/* Order Items Table */}
      <div className="space-y-3 overflow-x-auto">
        {data.order_items.map((oi) => {
          // Reference original item for display purposes
          const original = order.order_items.find((o) => o.id === oi.id);

          return (
            <div key={oi.id} className="bg-gray-50 rounded-lg p-3">
              <h3 className="font-semibold text-gray-900 text-sm mb-1">{original.item.name}</h3>
              <p className="text-xs text-gray-600 mb-2">৳{original.item.selling_price} each</p>

              <div className="flex items-center justify-between">
                <div className="flex items-center bg-white rounded border">
                  <button
                    type="button"
                    onClick={() => updateQuantity(oi.id, oi.quantity - 1)}
                    className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-l text-sm"
                  >
                    -
                  </button>
                  <span className="px-2 py-1 text-xs font-medium">{oi.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(oi.id, oi.quantity + 1)}
                    className="w-7 h-7 flex items-center justify-center text-white bg-[#6B7DFF] hover:bg-[#8297ff] rounded-r text-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
        <div className="mb-5 text-gray-800 font-bold text-lg">Total: ৳{total}</div>
        <div className="flex justify-center space-x-5">
          <Link
            href="/orders"
            className="w-64 flex justify-center items-center p-3 text-white rounded-md bg-gray-400 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={processing}
            className="w-64 p-3 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white rounded-lg hover:shadow-lg hover:scale-105 transition-all font-medium"
          >
            {processing ? "Updating..." : "Update"}
          </button>
        </div>
    </form>
  );
}

EditOrder.layout = (page) => <MainLayout title="Edit Order">{page}</MainLayout>;
