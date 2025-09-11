import { Link, router } from "@inertiajs/react";
import { useState, useRef, useEffect, use } from "react";
import { FiEdit, FiTrash2, FiInfo } from "react-icons/fi";
import { IoReceiptOutline } from "react-icons/io5";
import { LuSlidersHorizontal } from "react-icons/lu";
import { useReactToPrint } from "react-to-print";

import MainLayout from "../Layouts/MainLayout";
import { OrderReceipt } from "./OrderReceipt";
import { ConfirmationModal } from "../Components/ConfirmationModal";


export default function Orders({ orders }) {
    console.log('Orders:', orders);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const handleDeleteClick = (order) => {
        setSelectedOrder(order);
        setIsModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (selectedOrder) {
            router.delete(`/orders/${selectedOrder.id}`, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    setSelectedOrder(null);
                }
            });
        }
    };


    const receiptRef = useRef();
    const handlePrint = useReactToPrint({
        contentRef: receiptRef,
        copyStyles: true,
    });

    const handleOrderChange = () => {
        setTimeout(() => {
            handlePrint();
        }, 500); // Adjust delay as needed
    };

    const handleCancelDelete = () => {
        setIsModalOpen(false);
        setSelectedItem(null);
    };

    // console.log('Selected Order for Receipt:', selectedOrder);

    const [showFilters, setShowFilters] = useState(false);
    const filterOptions = ["Date", "Member ID", "Admin Name", "Staff Name"];
    const filterType = {
        "Date": "date",
        "Member ID": "number",
        "Admin Name": "text",
        "Staff Name": "text"
    };

    const [showSearchField, setShowSearchField] = useState(false);

    const [selectedFilter, setSelectedFilter] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");

    const handleSearch = (searchTerm) => {
        router.get('/orders', { filter: selectedFilter, query: searchTerm }, { preserveState: true, replace: true });
    }

    return (
        <>
            {/* Hidden receipt (only shown for print) */}
            <div className="hidden">
                <OrderReceipt ref={receiptRef} order={selectedOrder} />
            </div>

            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header Section */}
                    <div className="mb-8">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Orders Management</h1>
                                <p className="text-gray-600 mt-1">Manage your orders efficiently</p>
                            </div>

                            {showSearchField && (
                                <div className="flex items-center mt-4 sm:mt-0">
                                    <input
                                        type={filterType[selectedFilter] || 'text'}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder="Search orders..."
                                        className="w-full sm:w-64 px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <button
                                        type="button"
                                        className="ml-2 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-6 py-3 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium"
                                        onClick={() => handleSearch(searchTerm)}
                                    >
                                        Search
                                    </button>
                                </div>
                            )}

                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <button
                                        onClick={() => { setShowFilters(!showFilters); setShowSearchField(false); }}
                                        className="p-3 bg-white border border-gray-300 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200"
                                    >
                                        <LuSlidersHorizontal className="w-5 h-5 text-gray-600" />
                                    </button>

                                    {showFilters && (
                                        <div className="absolute mt-2 sm:top-0 sm:right-full sm:mr-2 w-48 bg-white border border-gray-300 rounded-xl shadow-lg p-4 z-10">
                                            {filterOptions.map((option) => (
                                                <button
                                                    key={option}
                                                    className="w-full text-left px-3 py-2 rounded hover:bg-gray-100 transition"
                                                    onClick={() => {
                                                        setShowFilters(!showFilters);
                                                        setSelectedFilter(option);
                                                        setShowSearchField(true);
                                                    }}
                                                >
                                                    {option}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Add Item Button */}
                                    <Link
                                        href="/home"
                                        className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-6 py-3 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                        </svg>
                                        Add Order
                                    </Link>
                            </div>
                        </div>
                    </div>

                    {/* Mobile View */}
                    <div className="sm:hidden space-y-4">
                        {orders.data.map((order) => (
                            <div
                                key={order.id}
                                className="bg-white rounded-lg shadow p-4 border border-gray-100"
                            >
                                {/* Order Header */}
                                <div className="flex justify-between items-center mb-2">
                                    <h2 className="text-lg font-bold text-gray-900 truncate">Order #{order.id}</h2>
                                    <span className="text-sm text-gray-700">{order.created_by?.name || 'N/A'}</span>
                                </div>
                                <p className="text-xs text-gray-500 mb-2">
                                    {new Date(order.created_at).toLocaleDateString()} • {new Date(order.created_at).toLocaleTimeString()}
                                </p>

                                {/* Order Details */}
                                <div className="space-y-1 mb-3">
                                    <p className="text-sm text-gray-600">Customer Mobile: <span className="font-semibold text-gray-900">{order.customer_mobile_number || 'N/A'}</span></p>
                                    <p className="text-sm text-gray-600">Total: <span className="font-semibold text-gray-900">৳{order.total}</span></p>
                                    <p className="text-sm text-gray-600">Payment Method: <span className="font-semibold text-gray-900">{order.payment_method}</span></p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex flex-wrap gap-2 mt-2">
                                    <button onClick={() => { setSelectedOrder({
                                        id: order.id,
                                        created_at: order.created_at,
                                        order_items: order.order_items,
                                        total: order.total,
                                    }); handleOrderChange(); }} className="flex items-center gap-1 text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-md">
                                        <IoReceiptOutline className="w-4 h-4" />
                                        Receipt
                                    </button>

                                    <Link
                                        href={`/orders/${order.id}`}
                                        className="flex items-center gap-1 text-xs font-medium bg-amber-100 text-amber-700 px-2 py-1 rounded-md"
                                    >
                                        <FiInfo className="w-4 h-4" />
                                        Details
                                    </Link>

                                    <Link
                                        href={`/orders/${order.id}/edit`}
                                        className="flex items-center gap-1 text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-md"
                                    >
                                        <FiEdit className="w-4 h-4" />
                                        Edit
                                    </Link>
                                    <button
                                        onClick={() => handleDeleteClick(order)}
                                        className="flex items-center gap-1 text-xs font-medium bg-red-100 text-red-700 px-2 py-1 rounded-md"
                                    >
                                        <FiTrash2 className="w-4 h-4" />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>


                    {/* Desktop View */}
                    <div className="hidden sm:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order Number</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created by</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer Mobile Number</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Method</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                                        <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {orders.data.map((order) => (
                                        <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">{order.id}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                                    {order.created_by.name ? order.created_by.name : 'N/A'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {order.customer_mobile_number ? order.customer_mobile_number : 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    {new Date(order.created_at).toLocaleDateString()} • {new Date(order.created_at).toLocaleTimeString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">৳{order.total}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex px-2 py-1 text-xs bg-blue-100 text-blue-700 font-semibold rounded-full uppercase">
                                                    {order.payment_method ? order.payment_method : 'N/A'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Link href={`/orders/${order.id}`} className="inline-flex px-2 py-1 text-xs bg-amber-100 text-amber-700 font-semibold rounded-full uppercase">
                                                    <FiInfo className="w-4 h-4 mr-1" />
                                                    Details
                                                </Link>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <div className="flex justify-end gap-4">
                                                    <button onClick={() => { setSelectedOrder(order); handleOrderChange(); }} className="text-[#6B7DFF] hover:text-[#8297ff] transition-colors">
                                                        <IoReceiptOutline className="w-5 h-5" />
                                                    </button>
                                                    <Link
                                                        href={`/orders/${order.id}/edit`}
                                                        className="text-[#6B7DFF] hover:text-[#8297ff] transition-colors"
                                                    >
                                                        <FiEdit className="w-5 h-5" />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDeleteClick(order)}
                                                        className="text-red-600 hover:text-red-800 transition-colors"
                                                    >
                                                        <FiTrash2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pagination */}
                    <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div className="text-sm text-gray-700">
                            Showing <span className="font-medium">{orders.from}</span> to <span className="font-medium">{orders.to}</span> of{' '}
                            <span className="font-medium">{orders.total}</span> results
                        </div>

                        <div className="flex items-center gap-2">
                            {orders.prev_page_url ? (
                                <Link
                                    href={orders.prev_page_url}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Previous
                                </Link>
                            ) : (
                                <span className="px-4 py-2 text-sm font-medium text-gray-400 bg-gray-100 border border-gray-200 rounded-lg cursor-not-allowed">
                                    Previous
                                </span>
                            )}

                            <span className="px-3 py-2 text-sm text-gray-700">
                                Page {orders.current_page} of {orders.last_page}
                            </span>

                            {orders.next_page_url ? (
                                <Link
                                    href={orders.next_page_url}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Next
                                </Link>
                            ) : (
                                <span className="px-4 py-2 text-sm font-medium text-gray-400 bg-gray-100 border border-gray-200 rounded-lg cursor-not-allowed">
                                    Next
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Confirmation Modal */}
                <ConfirmationModal
                    isOpen={isModalOpen}
                    setIsOpen={setIsModalOpen}
                    title="Delete Order"
                    message="Are you sure you want to delete this order? This action cannot be undone."
                    onConfirm={handleConfirmDelete}
                    onCancel={handleCancelDelete}
                />
            </div>
        </>
    );
}

Orders.layout = (page) => <MainLayout children={page} title="Orders" />;