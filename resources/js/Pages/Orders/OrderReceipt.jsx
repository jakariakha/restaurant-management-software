import React, { useRef } from "react";
import { Head } from "@inertiajs/react";
import { usePage } from "@inertiajs/react";
import { FiPrinter } from "react-icons/fi";
import { IoChevronBack } from "react-icons/io5";

export default function OrderReceipt({ order }) {
  const { auth } = usePage().props;
  const receiptRef = useRef();

  if (!order || !order.id) return <div>No order data available</div>;

  const handlePrint = () => {
    // Add small delay to ensure styles are applied before printing
    setTimeout(() => {
      window.print();
    }, 300);
  };

  return (
    <>
      <Head title={`Receipt #${order?.id}`} />

      {/* 🔸 Print-specific styles (FIXED for 2-page issue) */}
      <style>
        {`
        @media print {
          /* Hide all content first */
          body * {
            visibility: hidden;
          }
          /* Show only the receipt container and its content */
          .receipt-container, .receipt-container * {
            visibility: visible;
          }
          /* Isolate, position, and remove bottom margin/transform */
          .receipt-container {
            position: centered;
            left: 0; /* Use left: 0 instead of centering transform */
            top: 0;
            transform: none; /* Removed transform: translateX(-50%) */
            width: 58mm;
            padding: 5mm;
            page-break-inside: avoid;
            background: #fff;
            margin-bottom: 0 !important; /* Ensure no bottom margin pushes content */
          }
          /* Hide non-printable elements */
          .no-print {
            display: none !important;
          }
          /* Override Tailwind parent container classes to remove height/padding */
          .p-4 { 
            padding: 0 !important; 
          }
          .min-h-screen {
            min-height: auto !important;
            height: auto !important;
          }
          /* Set the physical paper size and remove default margins */
          @page {
            size: 58mm auto;
            margin: 0;
          }
          /* Crucial Fix: Reset HTML/Body styles to prevent forced second page */
          html, body {
            background: #fff;
            height: auto !important; /* Force height to content */
            min-height: 0 !important; /* Prevents default minimum height */
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
          }
        }
      `}
      </style>

      <div className="p-4 min-h-screen flex flex-col items-center bg-gray-100">
        {/* 🧾 Receipt Container (58mm width) */}
        <div
          ref={receiptRef}
          className="receipt-container"
          style={{
            width: "58mm",
            maxWidth: "58mm",
            padding: "5mm",
            fontFamily: "Courier, monospace",
            fontSize: "9pt",
            lineHeight: "1.2",
            backgroundColor: "#fff",
            color: "#000",
            margin: "0 auto",
          }}
        >
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: "8px" }}>
            <div
              style={{
                fontSize: "12pt",
                fontWeight: "bold",
                marginBottom: "2px",
              }}
            >
              House Full Bofia
            </div>
            <div style={{ fontSize: "8pt", marginBottom: "2px" }}>
              {auth.user.address}
            </div>
            <div style={{ fontSize: "8pt", marginBottom: "2px" }}>
              Phone: {auth.user.mobile_number}
            </div>
          </div>

          {/* Divider */}
          <div
            style={{ borderBottom: "1px dashed #000", marginBottom: "8px" }}
          ></div>

          {/* Order Info */}
          <div style={{ marginBottom: "8px" }}>
            <div style={{ fontSize: "8pt", marginBottom: "2px" }}>
              <strong>Order Number:</strong> {order?.id}
            </div>
            <div style={{ fontSize: "8pt", marginBottom: "2px" }}>
              <strong>Date:</strong>{" "}
              {order?.created_at
                ? new Date(order?.created_at).toLocaleDateString("en-GB")
                : "N/A"}
            </div>
            {order?.customer_mobile && (
              <div style={{ fontSize: "8pt", marginBottom: "2px" }}>
                <strong>Customer Mobile:</strong> {order.customer_mobile}
              </div>
            )}
             {/* If want to show member id, uncomment below */}

            {order?.member_id && (
              <div style={{ fontSize: '8pt', marginBottom: '2px' }}>
                <strong>Member ID:</strong> {order?.member_id}
              </div>
            )}

            <div style={{ fontSize: "8pt", marginBottom: "2px" }}>
              <strong>Payment Method:</strong>{" "}
              {order?.payment_method?.toUpperCase() || "N/A"}
            </div>
          </div>

          {/* Divider */}
          <div
            style={{ borderBottom: "1px dashed #000", marginBottom: "8px" }}
          ></div>

          {/* Items Table */}
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "8pt",
            }}
          >
            <thead>
              <tr>
                <th style={{ textAlign: "left", paddingBottom: "4px" }}>
                  Item
                </th>
                <th style={{ textAlign: "center", paddingBottom: "4px" }}>
                  Qty
                </th>
                <th style={{ textAlign: "right", paddingBottom: "4px" }}>
                  Price
                </th>
              </tr>
            </thead>
            <tbody>
              {order?.order_items?.map((item, index) => (
                <tr key={index}>
                  <td
                    style={{
                      textAlign: "left",
                      paddingBottom: "3px",
                      maxWidth: "25mm",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item?.item?.name ? item.item.name : item.name || "N/A"}
                  </td>
                  <td style={{ textAlign: "center", paddingBottom: "3px" }}>
                    {item.quantity || 0}
                  </td>
                  <td style={{ textAlign: "right", paddingBottom: "3px" }}>
                    ৳{item.selling_price || 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Divider */}
          <div
            style={{ borderBottom: "1px dashed #000", margin: "8px 0" }}
          ></div>

          {/* Total */}
          <div
            style={{
              textAlign: "right",
              marginBottom: "8px",
              fontWeight: "bold",
            }}
          >
            <div style={{ fontSize: "10pt" }}>
              Total: ৳{order?.total || 0}
            </div>
          </div>

          {/* Divider */}
          <div
            style={{ borderBottom: "1px dashed #000", margin: "8px 0" }}
          ></div>

          {/* Footer */}
          <div
            style={{
              textAlign: "center",
              fontSize: "8pt",
              marginTop: "8px",
            }}
          >
            <p>Thank you for your purchase!</p>
          </div>
        </div>

        {/* Buttons (hidden in print) */}
        <div className="mt-4 flex space-x-2 no-print">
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
}