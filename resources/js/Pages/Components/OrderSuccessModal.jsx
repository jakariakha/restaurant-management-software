import { Link } from "@inertiajs/react";
import React from "react";
import { LuCircleCheck } from "react-icons/lu";

export const OrderSuccessModal = ({ isOpen, setIsOpen, orderId, onPrint, onClose, title = "Order Successful!", message = "Your order has been placed successfully." }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-2xl w-96 max-w-md mx-4 relative">
        {/* Close button */}
        <button
          onClick={onClose || (() => setIsOpen(false))}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Success Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <LuCircleCheck className="text-green-600 w-8 h-8" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-gray-900 text-center mb-2">{title}</h2>

        {/* Message */}
        <p className="text-gray-600 text-center mb-6">{message}</p>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose || (() => setIsOpen(false))}
            className="flex-1 flex items-center justify-center px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
          >
            Close
          </button>
          <Link
            href={`/orders/${orderId}/receipt`}
            onClick={() => {
              onPrint();
              setIsOpen(false);
            }}
            className="flex-1 flex items-center justify-center px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
          >
            Print Receipt
          </Link>
        </div>
      </div>
    </div>
  );
};
