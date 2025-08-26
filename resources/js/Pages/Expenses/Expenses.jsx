import { Link, router } from "@inertiajs/react";
import { useState } from "react";
import { FiEdit, FiTrash2, FiPrinter } from "react-icons/fi";
import { IoReceiptOutline } from "react-icons/io5";


import MainLayout from "../Layouts/MainLayout";
import { ConfirmationModal } from "../Components/ConfirmationModal";

export default function Expenses({ expenses }) {
    console.log('Expenses:', expenses);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState(null);

    const handleDeleteClick = (expense) => {
        setSelectedExpense(expense);
        setIsModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (selectedExpense) {
            router.delete(`/expenses/${selectedExpense.id}`, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    setSelectedExpense(null);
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
                            <h1 className="text-3xl font-bold text-gray-900">Expense Management</h1>
                            <p className="text-gray-600 mt-1">Manage your expenses efficiently</p>
                        </div>

                        <div className="flex items-center gap-3">

                            {/* Add Expense Button */}
                            <Link
                                href="/expenses/create"
                                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-6 py-3 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Add Expense
                            </Link>
                        </div>
                    </div>
                </div>



                {/* Mobile View */}
                <div className="sm:hidden space-y-4">
                    {expenses.data.map((expense) => (
                        <div
                            key={expense.id}
                            className="bg-white rounded-lg shadow p-4 border border-gray-100"
                        >
                            {/* Expense Header */}
                            <div className="flex justify-between items-center mb-2">
                                <h2 className="text-lg font-bold text-gray-900 truncate">Expense #{expense.id}</h2>
                            </div>
                            <p className="text-xs text-gray-500 mb-2">
                                {new Date(expense.created_at).toLocaleDateString()} • {new Date(expense.created_at).toLocaleTimeString()}
                            </p>

                            {/* Expense Details */}
                            <div className="space-y-1 mb-3">
                                <p className="text-sm text-gray-600">Name: <span className="font-semibold text-gray-900">{expense.name || 'N/A'}</span></p>
                                <p className="text-sm text-gray-600">Amount: <span className="font-semibold text-gray-900">৳{expense.amount}</span></p>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap gap-2 mt-2">
                                {/* <button className="flex items-center gap-1 text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-md">
                                    <FiPrinter className="w-4 h-4" />
                                    Print
                                </button> */}
                                <Link
                                    href={`/expenses/${expense.id}/edit`}
                                    className="flex items-center gap-1 text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-md"
                                >
                                    <FiEdit className="w-4 h-4" />
                                    Edit
                                </Link>
                                <button
                                    onClick={() => handleDeleteClick(expense)}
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
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {expenses.data.map((expense) => (
                                    <tr key={expense.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{expense.name}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">৳{expense.amount}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {expense.date ? new Date(expense.date).toLocaleDateString() : 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                <Link
                                                    href={`/expenses/${expense.id}/edit`}
                                                    className="text-[#6B7DFF] hover:text-[#8297ff] transition-colors"
                                                >
                                                    <FiEdit className="w-5 h-5" />
                                                </Link>
                                                <button
                                                    onClick={() => handleDeleteClick(expense)}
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
                        Showing <span className="font-medium">{expenses.from}</span> to <span className="font-medium">{expenses.to}</span> of{' '}
                        <span className="font-medium">{expenses.total}</span> results
                    </div>

                    <div className="flex items-center gap-2">
                        {expenses.prev_page_url ? (
                            <Link
                                href={expenses.prev_page_url}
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
                            Page {expenses.current_page} of {expenses.last_page}
                        </span>

                        {expenses.next_page_url ? (
                            <Link
                                href={expenses.next_page_url}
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
    );
}

Expenses.layout = (page) => <MainLayout children={page} title="Expenses" />;