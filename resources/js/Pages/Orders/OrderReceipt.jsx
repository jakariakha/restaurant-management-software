// resources/js/Components/OrderReceipt.jsx
import React, { useEffect, useRef } from 'react';
import { Head } from '@inertiajs/react';

export default function OrderReceipt({ order }) {
  console.log(order);
  const receiptRef = useRef();

  useEffect(() => {
    window.print();
  }, []);

  return (
    <div ref={receiptRef} style={{ width: '300px', fontFamily: 'monospace' }}>
      <Head title={`Receipt #${order.id}`} />
      <div style={{ textAlign: 'center' }}>
        <h2>House Full Bofia</h2>
        <p>123 Main Street</p>
        <p>Phone: 0123456789</p>
      </div>
      <hr />
      <div>
        <p><strong>Order ID:</strong> {order.id}</p>
        <p><strong>Date:</strong> {new Date(order.created_at).toLocaleString()}</p>
        <p><strong>Customer:</strong> {order.customer_name}</p>
      </div>
      <hr />
      <table style={{ width: '100%' }}>
        <thead>
          <tr>
            <th>Item</th>
            <th style={{ textAlign: 'right' }}>Qty</th>
            <th style={{ textAlign: 'right' }}>Price</th>
          </tr>
        </thead>
        <tbody>
          {order.order_items.map((orderItem, index) => (
            <tr key={index}>
              <td>{orderItem.item.name}</td>
              <td style={{ textAlign: 'right' }}>{orderItem.quantity}</td>
              <td style={{ textAlign: 'right' }}>{orderItem.selling_price}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <hr />
      <div style={{ textAlign: 'right' }}>
        <p><strong>Total:</strong> {order.total}</p>
      </div>
      <hr />
      <div style={{ textAlign: 'center' }}>
        <p>Thank you for your purchase!</p>
      </div>
    </div>
  );
}
