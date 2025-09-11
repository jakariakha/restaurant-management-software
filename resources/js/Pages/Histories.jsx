import { Link, router } from "@inertiajs/react";
import { useState } from "react";
import { FiEdit, FiTrash2, FiInfo } from "react-icons/fi";
import { IoReceiptOutline } from "react-icons/io5";

import MainLayout from "./Layouts/MainLayout";
import { ConfirmationModal } from "./Components/ConfirmationModal";

export default function Histories({ histories }) {
    console.log('Orders:', histories);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedHistory, setSelectedHistory] = useState(null);

    const handleDeleteClick = (history) => {
        setSelectedHistory(history);
        setIsModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (selectedHistory) {
            router.delete(`/histories/${selectedHistory.id}`, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    setSelectedHistory(null);
                }
            });
        }
    };

    const handleCancelDelete = () => {
        setIsModalOpen(false);
        setSelectedItem(null);
    };

    const [searchTerm, setSearchTerm] = useState("");

    const handleSearch = (searchTerm) => {
        router.get('/histories', { search: searchTerm }, { preserveState: true, replace: true });
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header Section */}
                <div className="mb-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Histories Management</h1>
                            <p className="text-gray-600 mt-1">Manage your histories efficiently</p>
                        </div>
                        <div className="flex items-center mt-4 sm:mt-0">
                            <input
                                type='text'
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search histories..."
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
                    </div>
                </div>

                {/* Mobile View */}
                <div className="sm:hidden space-y-4">
                    {histories.data.map((history) => (
                        <div key={history.id} className="bg-white rounded-lg shadow p-4 border border-gray-100">

                            {/* Header */}
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="font-bold text-gray-900 truncate">{history.model_type}</h3>
                                <span className={`text-xs font-semibold uppercase ${history.action === 'created' || history.action === 'updated' ? 'text-green-500' : 'text-red-500'
                                    }`}>
                                    {history.action}
                                </span>
                            </div>

                            {/* Date & Time */}
                            <p className="text-xs text-gray-500 mb-2">
                                {new Date(history.created_at).toLocaleDateString()} • {new Date(history.created_at).toLocaleTimeString()}
                            </p>

                            {/* User Badge */}
                            <div className="mb-3">
                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-700">
                                    User: {history.user?.name || 'N/A'}
                                </span>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleDeleteClick(history)}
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
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject ID</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">When</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {histories.data.map((history) => (
                                    <tr key={history.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                                {history.user?.name ? history.user?.name : 'N/A'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap uppercase">
                                            <span className={`text-md ${history.action === 'created' || history.action === 'updated' ? 'text-green-500' : 'text-red-500'} uppercase`}>{history.action}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-sm text-gray-900">{history.model_type}</span>
                                        </td>
                                        <td>
                                            {history.model_id}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{new Date(history.created_at).toLocaleDateString()} {new Date(history.created_at).toLocaleTimeString()}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">

                                                <button
                                                    onClick={() => handleDeleteClick(history)}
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
                        Showing <span className="font-medium">{histories.from}</span> to <span className="font-medium">{histories.to}</span> of{' '}
                        <span className="font-medium">{histories.total}</span> results
                    </div>

                    <div className="flex items-center gap-2">
                        {histories.prev_page_url ? (
                            <Link
                                href={histories.prev_page_url}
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
                            Page {histories.current_page} of {histories.last_page}
                        </span>

                        {histories.next_page_url ? (
                            <Link
                                href={histories.next_page_url}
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
                title="Delete History"
                message="Are you sure you want to delete this history? This action cannot be undone."
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
            />
        </div>
    );
}

Histories.layout = (page) => <MainLayout children={page} title="Histories" />;