import { Link, router } from "@inertiajs/react";
import { useState, useRef, useEffect } from "react";
import { usePage } from "@inertiajs/react";
import { FiEdit, FiTrash2, FiInfo } from "react-icons/fi";
import { IoReceiptOutline } from "react-icons/io5";
import { LuSlidersHorizontal } from "react-icons/lu";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import MainLayout from "../Layouts/MainLayout";
import { ConfirmationModal } from "../Components/ConfirmationModal";
import { Pagination } from "../Components/Pagination";
import { ClearButton } from "../Components/ClearButton";

export default function Orders({ orders }) {
    const { auth } = usePage().props;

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

    const handleCancelDelete = () => {
        setIsModalOpen(false);
        setSelectedOrder(null);
    };

    const [showFilters, setShowFilters] = useState(false);

    const filterOptions = ["Date", "Member ID", "Admin Name", "Staff Name", "Customer Mobile", "Order Number"];
    const filterType = {
        "Date": "date",
        "Member ID": "number",
        "Admin Name": "text",
        "Staff Name": "text",
        "Customer Mobile": "number",
        "Order Number": "number"
    };

    const [selectedFilter, setSelectedFilter] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Handle search
    const handleSearch = (searchTerm) => {
        if (!searchTerm.trim() && !selectedFilter) {
            router.get('/orders', {}, { preserveState: true, replace: true });
            return;
        }

        if (selectedFilter && searchTerm) {
            router.get('/orders', { [selectedFilter.toLowerCase().replace(/\s+/g, '_')]: searchTerm }, { preserveState: true, replace: true });
            return;
        }
    }

    // Clear search
    const handleSearchClear = () => {
        setSearchTerm("");
    }

    // Clear filter
    const handleFilterClear = () => {
        router.get('/orders', {}, { preserveState: true, replace: true });
    }

    const isDisabled = selectedFilter === 'Customer Mobile' && (11 > searchTerm.length || 11 < searchTerm.length);

    // Download PDF
    const downloadPDF = () => {
        if (auth.user.role !== 'super_admin') return;

        const doc = new jsPDF();

        // Title & Date Range
        doc.setFontSize(16);
        doc.text("Orders Report", 14, 20);
        doc.setFontSize(12);
        doc.text(`Generated on: ${new Date().toLocaleDateString('en-GB')} • ${new Date().toLocaleTimeString()}`, 14, 28);
        doc.text(`Total Orders: ${orders.data.length}`, 14, 34);

        // Y position tracker
        let currentY = 20 + 23; // initial top margin
        const pageMargin = 14; // left/right margin
        const spacingBetweenOrders = 10;

        orders.data.forEach((order, index) => {
            const pageHeight = doc.internal.pageSize.getHeight();

            // Header height (Order details)
            const headerHeight = 35;

            // We will draw table first to measure it dynamically
            let tableColumn = ["Item Name", "Quantity", "Selling Price", "Total"];
            let tableRows = order.order_items.map(item => [
                item.item?.name || "N/A",
                item.quantity,
                item.selling_price,
                item.total,
            ]);

            // Estimate: startY = currentY + headerHeight
            if (currentY + headerHeight + tableRows.length * 10 > pageHeight) {
                doc.addPage();
                currentY = 20; // reset Y for new page
            }

            // Draw Order Header
            doc.setFontSize(10);
            doc.text(`Order #${order.id}`, pageMargin, currentY);
            doc.text(`Created by: ${order.created_by?.name || 'N/A'}`, pageMargin, currentY + 6);
            doc.text(`Date: ${new Date(order.created_at).toLocaleDateString('en-GB')} • ${new Date(order.created_at).toLocaleTimeString()}`, pageMargin, currentY + 12);
            doc.text(`Customer Mobile: ${order.customer_mobile_number || 'N/A'}`, pageMargin, currentY + 18);
            doc.text(`Total: ${order.total} Taka`, pageMargin, currentY + 24);
            doc.text(`Payment Method: ${order.payment_method}`, pageMargin, currentY + 30);

            // Draw Table
            autoTable(doc, {
                startY: currentY + headerHeight,
                head: [tableColumn],
                body: tableRows,
                theme: "grid",
                headStyles: { fillColor: [33, 150, 243] },
                alternateRowStyles: { fillColor: [240, 240, 240] },
                margin: { top: 0 },
            });

            // Update currentY for next order
            currentY = doc.lastAutoTable.finalY + spacingBetweenOrders;
        });
        doc.save("Orders_Report.pdf");
    };

    return (
        <>
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header Section */}
                    <div className="w-full px-4 sm:px-6 lg:px-8 py-4">
                        <div className="flex flex-col gap-4">
                            {/* Header Section */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div>
                                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Orders Management</h1>
                                    <p className="text-gray-600 mt-1 text-xs sm:text-sm lg:text-base">Manage your orders efficiently</p>
                                </div>

                                {/* Filter and Add Order Buttons - Desktop */}
                                <div className="hidden sm:flex items-center gap-3">
                                    <div className="relative">
                                        <button
                                            onClick={() => { setShowFilters(!showFilters) }}
                                            className="p-2.5 lg:p-3 bg-white border border-gray-300 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200"
                                        >
                                            <LuSlidersHorizontal className="w-4 h-4 lg:w-5 lg:h-5 text-gray-600" />
                                        </button>
                                    </div>

                                    <Link
                                        href="/home"
                                        className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-4 lg:px-6 py-2 lg:py-3 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium text-sm lg:text-base whitespace-nowrap"
                                    >
                                        <svg className="w-4 h-4 lg:w-5 lg:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                        </svg>
                                        <span>Add Order</span>
                                    </Link>
                                </div>

                                            {showFilters && (
                                            <div className="fixed inset-0 backdrop-blur-sm bg-black/50 flex items-center justify-center z-50">
                                                <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md mx-4 relative">
                                                    <button
                                                        onClick={() => { setShowFilters(!showFilters) }}
                                                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                                                    >
                                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                    </button>

                                                    {filterOptions.map((item, idx) => (
                                                        <label
                                                            key={idx}
                                                            className="flex items-center gap-3 p-2 cursor-pointer rounded-md hover:bg-gray-100"
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                name="filter"
                                                                value={idx}
                                                                checked={selectedFilter === item}
                                                                onChange={() => { setSelectedFilter(prev => prev === item ? null : item); setShowFilters(!showFilters); handleFilterClear(); }}
                                                                className="w-4 h-4 text-green-600 border-gray-300 focus:ring-2 focus:ring-green-500"
                                                            />
                                                            <span className="text-gray-700">{item}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                            </div>

                            {/* Search Section */}
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                <input
                                    type={filterType[selectedFilter] || 'number'}
                                    value={searchTerm || ''}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search orders by selected filter..."
                                    className="flex-1 px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={isDisabled || !searchTerm.trim() || !selectedFilter}
                                        className="flex-1 sm:flex-none bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-6 sm:px-8 py-2 sm:py-2.5 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium text-sm sm:text-base disabled:cursor-not-allowed disabled:opacity-50"
                                        onClick={() => handleSearch(searchTerm)}
                                    >
                                        Search
                                    </button>

                                    {searchTerm.trim() && <ClearButton handleClear={handleSearchClear} />}
                                </div>
                            </div>

                            {/* Mobile Only - Filter and Add Order Buttons */}
                            <div className="flex sm:hidden items-center gap-2">
                                <div className="relative flex-1">
                                    <button
                                        onClick={() => { setShowFilters(!showFilters) }}
                                        className="w-full flex items-center justify-center gap-2 p-2.5 bg-white border border-gray-300 rounded-xl hover:shadow-lg transition-all duration-200"
                                    >
                                        <LuSlidersHorizontal className="w-4 h-4 text-gray-600" />
                                        <span className="text-sm font-medium text-gray-700">Filters</span>
                                    </button>
                                </div>

                                <Link
                                    href="/home"
                                    className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-4 py-2.5 rounded-xl hover:shadow-lg transition-all duration-200 font-medium text-sm"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                    <span>Add Order</span>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {auth.user.role === 'super_admin' && <div className="flex justify-end mb-4">
                        <button
                            onClick={downloadPDF}
                            disabled={orders.data.length === 0}
                            className="mt-2 sm:mt-0 px-4 py-2 bg-indigo-400 text-white font-medium rounded-lg hover:bg-indigo-400 disabled:bg-indigo-300 transition duration-150"
                        >
                            Download PDF
                        </button>
                    </div>}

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
                                    {new Date(order.created_at).toLocaleDateString('en-GB')} • {new Date(order.created_at).toLocaleTimeString()}
                                </p>

                                {/* Order Details */}
                                <div className="space-y-1 mb-3">
                                    <p className="text-sm text-gray-600">Customer Mobile: <span className="font-semibold text-gray-900">{order.customer_mobile_number || 'N/A'}</span></p>
                                    <p className="text-sm text-gray-600">Total: <span className="font-semibold text-gray-900">৳{order.total}</span></p>
                                    <p className="text-sm text-gray-600">Payment Method: <span className="font-semibold text-gray-900">{order.payment_method}</span></p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex flex-wrap gap-2 mt-2">
                                    <Link
                                        href={`/orders/${order.id}/receipt`}
                                        className="flex items-center gap-1 text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-md"
                                    >
                                        <IoReceiptOutline className="w-4 h-4" />
                                        Receipt
                                    </Link>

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
                                                    <Link
                                                        href={`/orders/${order.id}/receipt`}
                                                        className="flex items-center gap-1 text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-md"
                                                    >
                                                        <IoReceiptOutline className="w-4 h-4" />
                                                        Receipt
                                                    </Link>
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
                    <Pagination values={orders} />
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