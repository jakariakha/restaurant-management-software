import React, { forwardRef } from "react";

export const OrderReceipt = forwardRef(({ order }, ref) => {
  if (!order) return null;

  return (
    <div ref={ref} style={{ width: 300, fontFamily: "monospace", padding: 10 }}>
      <div style={{ textAlign: "center", marginBottom: 10 }}>
        <h2>House Full Bofia</h2>
        <p>123 Main Street</p>
        <p>Phone: 0123456789</p>
      </div>

      <hr />

      <p>Order ID: {order.id}</p>
      <p>Cashier: {order.created_by?.name || "N/A"}</p>
      <p>Date: {new Date(order.created_at).toLocaleString()}</p>

      <hr />

      <p style={{ fontWeight: "bold" }}>Items:</p>
      {order.items?.map((item) => (
        <div key={item.id} style={{ display: "flex", justifyContent: "space-between" }}>
          <span>{item.name} x{item.quantity}</span>
          <span>৳{item.price * item.quantity}</span>
        </div>
      ))}

      <hr />
      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold" }}>
        <span>Total:</span>
        <span>৳{order.total}</span>
      </div>

      <p style={{ textAlign: "center", marginTop: 10 }}>Thank you for your purchase!</p>
    </div>
  );
});
