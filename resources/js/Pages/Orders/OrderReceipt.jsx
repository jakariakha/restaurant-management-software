import React, { useEffect, useRef, forwardRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Head } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import { FiPrinter } from "react-icons/fi";
import { IoChevronBack } from "react-icons/io5";

export default function OrderReceipt({ order }) {
  const { auth } = usePage().props;
  if (!order || !order.id) return <div ref={ref}>No order data available</div>;

  const receiptRef = useRef();
  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
    copyStyles: true,
  });

  return (
    <>
      <div className="p-4 min-h-screen flex flex-col items-center bg-gray-100">
        <div
          ref={receiptRef}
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
              <strong>Date:</strong> {order?.created_at ? new Date(order?.created_at).toLocaleDateString('en-GB') : 'N/A'}
            </div>
            {order?.customer_mobile && (
              <div style={{ fontSize: '8pt', marginBottom: '2px' }}>
                <strong>Customer Mobile:</strong> {order.customer_mobile}
              </div>
            )}
            
            {/* If want to show member id, uncomment below */}

            {/* {order?.member_id && (
              <div style={{ fontSize: '8pt', marginBottom: '2px' }}>
                <strong>Member ID:</strong> {order?.member_id}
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
                    {item?.item?.name ? item.item.name : item.name || 'N/A'}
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

        <div className="mt-4 flex space-x-2">
          <button
            className="bg-gray-300 text-gray-800 px-4 py-2 rounded"
            onClick={() => window.history.back()}
          >
            <IoChevronBack className="inline-block mr-1" />
            Back
          </button>
          <button
            className="bg-indigo-400 text-white px-4 py-2 rounded"
            onClick={handlePrint}
          >
            <FiPrinter className="inline-block mr-1" />
            Print
          </button>

        </div>
      </div>
    </>
  );
};


