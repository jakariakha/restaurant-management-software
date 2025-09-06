import { Link, router } from "@inertiajs/react";
import { useState } from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";

import MainLayout from "../Layouts/MainLayout";
import { ConfirmationModal } from "../Components/ConfirmationModal";

export default function Items({ items }) {
    // console.log('Items:', items);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    const handleDeleteClick = (item) => {
        setSelectedItem(item);
        setIsModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (selectedItem) {
            router.delete(`/items/${selectedItem.id}`, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    setSelectedItem(null);
                }
            });
        }
    };

    const handleCancelDelete = () => {
        setIsModalOpen(false);
        setSelectedItem(null);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header Section */}
                <div className="mb-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Items Management</h1>
                            <p className="text-gray-600 mt-1">Manage your inventory items efficiently</p>
                        </div>

                        <div className="flex items-center gap-3">

                            {/* Add Item Button */}
                            <Link
                                href="/items/create"
                                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-6 py-3 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Add Item
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Mobile View */}
                <div className="sm:hidden space-y-4">
                    {items.data.map((item) => (
                        <div key={item.id} className="bg-white rounded-lg shadow p-4 border border-gray-100">
                            {/* Image Section */}
                            <div className="relative h-48 mb-4">
                                {item.image ? (
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-full h-full object-cover rounded-lg"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-lg">
                                        <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                )}

                                <span className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-bold ${item.quantity > 10 ? 'bg-green-100 text-green-800'
                                        : item.quantity > 0 ? 'bg-yellow-100 text-yellow-800'
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                    {item.quantity} in stock
                                </span>
                            </div>

                            {/* Content Section */}
                            <h3 className="font-bold text-lg text-gray-900 mb-2 truncate">{item.name}</h3>

                            <div className="flex flex-wrap gap-2 mb-3">
                                <span className="text-xs font-medium bg-purple-100 text-purple-700 px-2 py-1 rounded-full">{item.menu}</span>
                                <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{item.category}</span>
                            </div>

                            <div className="space-y-1 mb-3">
                                <div className="flex justify-between items-center text-sm text-gray-600">
                                    <span>Cost Price:</span>
                                    <span className="font-semibold text-gray-900">৳{item.cost_price}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm text-gray-600">
                                    <span>Selling Price:</span>
                                    <span className="font-bold text-green-600">৳{item.selling_price}</span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap gap-2">
                                <Link
                                    href={`/items/${item.id}/edit`}
                                    className="flex items-center gap-1 text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-md"
                                >
                                    <FiEdit className="w-4 h-4" />
                                    Edit
                                </Link>
                                <button
                                    onClick={() => handleDeleteClick(item)}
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
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Menu</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost Price</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Selling Price</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                                    <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {items.data.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                                                    {item.image ? (
                                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center">
                                                            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                            </svg>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{item.name}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                                {item.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                                                {item.menu}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">৳{item.cost_price}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">৳{item.selling_price}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${item.quantity > 10
                                                    ? 'bg-green-100 text-green-800'
                                                    : item.quantity > 0
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-red-100 text-red-800'
                                                }`}>
                                                {item.quantity}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                <Link
                                                    href={`/items/${item.id}/edit`}
                                                    className="text-[#6B7DFF] hover:text-[#8297ff] transition-colors"
                                                >
                                                    <FiEdit className="w-5 h-5" />
                                                </Link>
                                                <button
                                                    onClick={() => handleDeleteClick(item)}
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
                        Showing <span className="font-medium">{items.meta.from}</span> to <span className="font-medium">{items.meta.to}</span> of{' '}
                        <span className="font-medium">{items.meta.total}</span> results
                    </div>

                    <div className="flex items-center gap-2">
                        {items.links.prev ? (
                            <Link
                                href={items.links.prev}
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
                            Page {items.meta.current_page} of {items.meta.last_page}
                        </span>

                        {items.links.next ? (
                            <Link
                                href={items.links.next}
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
                title="Delete Item"
                message={`Are you sure you want to delete "${selectedItem?.name}"? This action cannot be undone.`}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
            />
        </div>
    );
}

Items.layout = (page) => <MainLayout children={page} title="Items" />;