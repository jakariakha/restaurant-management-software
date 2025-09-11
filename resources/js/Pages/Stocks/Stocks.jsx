import { Link, router } from "@inertiajs/react";
import { useState } from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";

import MainLayout from "../Layouts/MainLayout";
import { ConfirmationModal } from "../Components/ConfirmationModal";

export default function Stocks({ stocks }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedStock, setSelectedStock] = useState(null);

    const handleDeleteClick = (stock) => {
        setSelectedStock(stock);
        setIsModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (selectedStock) {
            // Perform delete action here
            router.delete(`/stocks/${selectedStock.id}`, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    setSelectedStock(null);
                }
            });
        }
    };

    const handleCancelDelete = () => {
        setIsModalOpen(false);
        setSelectedMenu(null);
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header Section */}
            <div className="mb-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Stocks Management</h1>
                        <p className="text-gray-600 mt-1">Manage your stocks efficiently</p>
                    </div>

                    <div className="flex items-center gap-3">

                        {/* Add Stock Button */}
                        <Link
                            href="/stocks/create"
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-6 py-3 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Add Stock
                        </Link>
                    </div>
                </div>
            </div>

            {/* Mobile View */}
            <div className="sm:hidden space-y-4">
                {stocks?.data.map((stock) => (
                    <div key={stock.id} className="bg-white rounded-lg shadow p-4 border border-gray-100">

                        {/* Header */}
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="font-bold text-gray-900 truncate">{stock.name}</h3>
                            <span className="text-xs text-gray-500 font-medium">ID: {stock.id}</span>
                        </div>
                        <p className="text-gray-600 text-sm mb-1">Price: <span className="font-semibold text-gray-900">৳{stock.price}</span></p>
                        <p className="text-gray-600 text-sm mb-1">Quantity: <span className="font-semibold text-gray-900">{stock.quantity}</span></p>
                        <p className="text-gray-600 text-sm mb-1">Date: <span className="font-semibold text-gray-900">{new Date(stock.created_at).toLocaleDateString()} • {new Date(stock.created_at).toLocaleTimeString()}</span></p>
                        {/* Action Buttons */}
                        <div className="flex gap-2 mt-2">
                            <Link
                                href={`/stocks/${stock.id}/edit`}
                                className="flex items-center gap-1 text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-md"
                            >
                                <FiEdit className="w-4 h-4" />
                                Edit
                            </Link>
                            <button
                                onClick={() => handleDeleteClick(stock)}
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
            <div className="hidden sm:block overflow-x-auto bg-white rounded-lg shadow-md">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">Name</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">Price</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">Quantity</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">Date</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200">
                        {stocks?.data.map((stock) => (
                            <tr
                                key={stock.id}
                                className="hover:bg-gray-50 transition-colors"
                            >
                                <td className="px-4 py-3 text-gray-800 font-medium">{stock.name}</td>
                                <td className="px-4 py-3 text-gray-600">৳{stock.price}</td>
                                <td className="px-4 py-3 text-gray-600">{stock.quantity}</td>
                                <td className="px-4 py-3 text-gray-600">{new Date(stock.created_at).toLocaleDateString()} • {new Date(stock.created_at).toLocaleTimeString()}</td>
                                <td className="px-4 py-3 flex">
                                    <Link
                                        href={`/stocks/${stock.id}/edit`}
                                        className="text-[#6B7DFF] px-3 py-1 rounded-md transition-colors"
                                    >
                                        <FiEdit className="w-5 h-5" />
                                    </Link>
                                    <button
                                        onClick={() => handleDeleteClick(stock)}
                                        className="text-red-600 px-3 py-1 rounded-md  transition-colors"
                                    >
                                        <FiTrash2 className="w-5 h-5" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-3 flex justify-center items-center">
                {stocks?.prev_page_url ? (
                    <Link
                        href={stocks.prev_page_url}
                        className="mr-2 px-4 py-2 rounded-md text-white bg-[#6B7DFF] hover:bg-[#8297ff] transition-colors"
                    >
                        Previous
                    </Link>
                ) : (<span className="bg-gray-100 mr-2 px-4 py-2 shadow-md rounded-md text-gray-400">Previous</span>)}

                <span className="mx-4 px-3 py-2 text-sm text-gray-600">
                    Page {stocks?.current_page} of {stocks?.last_page}
                </span>

                {stocks?.next_page_url ? (
                    <Link
                        href={stocks.next_page_url}
                        className="px-4 py-2 rounded-md text-white bg-[#6B7DFF] hover:bg-[#8297ff] transition-colors"
                    >
                        Next
                    </Link>
                ) : (<span className="bg-gray-100 px-4 py-2 shadow-md rounded-md text-gray-400">Next</span>)}
            </div>

            {/* Confirmation Modal */}
            <ConfirmationModal
                isOpen={isModalOpen}
                setIsOpen={setIsModalOpen}
                title="Delete Stock"
                message={`Are you sure you want to delete "${selectedStock?.name}"? This action cannot be undone.`}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
            />
        </div>
    );
}

Stocks.layout = (page) => <MainLayout children={page} title="Stocks" />;