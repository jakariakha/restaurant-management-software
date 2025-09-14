import React, { useEffect, useRef, forwardRef } from 'react';
import { Head } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';

export const OrderReceipt = forwardRef(({ order }, ref) => {
  const { auth } = usePage().props;
  if (!order || !order.id) return <div ref={ref}>No order data available</div>;
  return (
    <div 
      ref={ref} 
      style={{ 
        width: '58mm',             // Standard thermal receipt width
        maxWidth: '58mm',          // Enforce maximum width
        padding: '5mm',            // Add some padding inside
        fontFamily: 'Courier, monospace',
        fontSize: '9pt',           // Smaller font size
        lineHeight: '1.2',         // Tighter line height
        backgroundColor: '#fff',   // White background
        color: '#000',             // Black text
        margin: '0 auto',          // Center the receipt
      }}
    >
      <Head title={`Receipt #${order?.id}`} />
      
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '8px' }}>
        <div style={{ fontSize: '12pt', fontWeight: 'bold', marginBottom: '2px' }}>House Full Bofia</div>
        <div style={{ fontSize: '8pt', marginBottom: '2px' }}>{auth.user.address}</div>
        <div style={{ fontSize: '8pt', marginBottom: '2px' }}>Phone: {auth.user.mobile_number}</div>
      </div>
      
      {/* Divider */}
      <div style={{ borderBottom: '1px dashed #000', marginBottom: '8px' }}></div>
      
      {/* Order Info */}
      <div style={{ marginBottom: '8px' }}>
        <div style={{ fontSize: '8pt', marginBottom: '2px' }}>
          <strong>Order Number:</strong> {order?.id}
        </div>
        <div style={{ fontSize: '8pt', marginBottom: '2px' }}>
          <strong>Date:</strong> {order?.created_at ? new Date(order?.created_at).toLocaleDateString() : new Date().toLocaleDateString()}
        </div>
        {order?.customer_mobile && (
          <div style={{ fontSize: '8pt', marginBottom: '2px' }}>
            <strong>Customer Mobile:</strong> {order.customer_mobile}
          </div>
        )}
        {/* {order?.member_id && (
          <div style={{ fontSize: '8pt', marginBottom: '2px' }}>
            <strong>Member ID:</strong> {order.member_id}
          </div>
        )} */}
        <div style={{ fontSize: '8pt', marginBottom: '2px' }}>
          <strong>Payment Method:</strong> {order?.payment_method?.toUpperCase() || 'N/A'}
        </div>
      </div>
      
      {/* Divider */}
      <div style={{ borderBottom: '1px dashed #000', marginBottom: '8px' }}></div>
      
      {/* Items */}
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '8pt' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', paddingBottom: '4px' }}>Item</th>
            <th style={{ textAlign: 'center', paddingBottom: '4px' }}>Qty</th>
            <th style={{ textAlign: 'right', paddingBottom: '4px' }}>Price</th>
          </tr>
        </thead>
        <tbody>
          {order?.order_items && order?.order_items.map((item, index) => (
            <tr key={index}>
              <td style={{ 
                textAlign: 'left', 
                paddingBottom: '3px',
                maxWidth: '25mm',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {item?.item?.name ? item.item.name : item.name || 'Unknown Item'}
              </td>
              <td style={{ textAlign: 'center', paddingBottom: '3px' }}>
                {item.quantity || 0}
              </td>
              <td style={{ textAlign: 'right', paddingBottom: '3px' }}>
                ৳{item.selling_price || 0}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* Divider */}
      <div style={{ borderBottom: '1px dashed #000', margin: '8px 0' }}></div>
      
      {/* Total */}
      <div style={{ textAlign: 'right', marginBottom: '8px', fontWeight: 'bold' }}>
        <div style={{ fontSize: '10pt' }}>Total: ৳{order?.total || 0}</div>
      </div>
      
      {/* Divider */}
      <div style={{ borderBottom: '1px dashed #000', margin: '8px 0' }}></div>
      
      {/* Footer */}
      <div style={{ textAlign: 'center', fontSize: '8pt', marginTop: '8px' }}>
        <p>Thank you for your purchase!</p>
      </div>
    </div>
  );
});