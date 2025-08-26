import { Link, router } from "@inertiajs/react";
import { useState } from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";

import MainLayout from "../Layouts/MainLayout";
import { ConfirmationModal } from "../Components/ConfirmationModal";

export default function Users({ users }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    console.log(users);

    const handleDeleteClick = (user) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (selectedUser) {
            router.delete(`/users/${selectedUser.id}`, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    setSelectedUser(null);
                }
            });
        }
    };

    const handleCancelDelete = () => {
        setIsModalOpen(false);
        setSelectedUser(null); // Fixed: was setSelectedMenu
    };

    // Helper function to get user roles
    const getUserRoles = (user) => {
        if (user.roles && Array.isArray(user.roles)) {
            return user.roles.map(role => role.name).join(', ');
        }
        if (user.roles && user.roles.length > 0) {
            return user.roles[0].name;
        }
        if (user.role_name) {
            return user.role_name;
        }
        return 'No Role';
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header Section */}
            <div className="mb-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Users Management</h1>
                        <p className="text-gray-600 mt-1">Manage your users efficiently</p>
                    </div>

                    <div className="flex items-center gap-3">

                        {/* Add User Button */}
                        <Link
                            href="/users/create"
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-6 py-3 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Add User
                        </Link>
                    </div>
                </div>
            </div>


            {/* Mobile View */}
            <div className="block md:hidden space-y-4">
                {users.data.map((user) => (
                    <div key={user.id} className="bg-white rounded-lg shadow p-4 border border-gray-100">
                        {/* Header */}
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="font-bold text-gray-900">{user.name}</h3>
                        </div>

                        {/* User Info */}
                        <div className="space-y-1 mb-3 text-sm text-gray-600">
                            <p>Email: <span className="font-semibold text-gray-900">{user.email}</span></p>
                            <p>Mobile: <span className="font-semibold text-gray-900">{user.mobile_number || 'N/A'}</span></p>
                            <p>Address: <span className="font-semibold text-gray-900">{user.address || 'N/A'}</span></p>
                        </div>

                        {/* Role Badge */}
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 mb-3">
                            {getUserRoles(user)}
                        </span>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-2">
                            <Link
                                href={`/users/${user.id}/edit`}
                                className="flex items-center gap-1 text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-md"
                            >
                                <FiEdit className="w-4 h-4" />
                                Edit
                            </Link>
                            <button
                                onClick={() => handleDeleteClick(user)}
                                className="flex items-center gap-1 text-xs font-medium bg-red-100 text-red-700 px-2 py-1 rounded-md"
                            >
                                <FiTrash2 className="w-4 h-4" />
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>


            {/* Desktop view */}
            <div className="hidden md:block overflow-x-auto bg-white rounded-lg shadow-md">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">
                                Name
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">
                                Email
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">
                                Mobile Number
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">
                                Address
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">
                                Role
                            </th>
                            <th className="px-4 py-3 text-right text-sm font-medium text-gray-700 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200">
                        {users.data.map((user) => (
                            <tr
                                key={user.id}
                                className="hover:bg-gray-50 transition-colors"
                            >   
                                <td className="px-4 py-3 text-gray-800 font-medium">{user.name}</td>
                                <td className="px-4 py-3 text-gray-600">{user.email}</td>
                                <td className="px-4 py-3 text-gray-600">{user.mobile_number || 'N/A'}</td>
                                <td className="px-4 py-3 text-gray-600">{user.address || 'N/A'}</td>
                                <td className="px-4 py-3">
                                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                        {getUserRoles(user)}
                                    </span>
                                </td>
                                <td className="px-4 py-3 flex justify-end gap-2">
                                    <Link
                                        href={`/users/${user.id}/edit`}
                                        className="text-[#6B7DFF]  px-3 py-1 rounded-md transition-colors"
                                    >
                                        <FiEdit className="w-5 h-5" />
                                    </Link>
                                    <button
                                        onClick={() => handleDeleteClick(user)} // Fixed: was menu
                                        className="text-red-600 px-3 py-1 rounded-md transition-colors"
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
                {users.prev_page_url ? (
                    <Link
                        href={users.prev_page_url}
                        className="mr-2 px-4 py-2 rounded-md text-white bg-[#6B7DFF] hover:bg-[#8297ff] transition-colors"
                    >
                        Previous
                    </Link>
                ) : (<span className="bg-gray-100 mr-2 px-4 py-2 shadow-md rounded-md text-gray-400">Previous</span>)}

                <span className="mx-4 px-3 py-2 text-sm text-gray-600">
                    Page {users.current_page} of {users.last_page}
                </span>

                {users.next_page_url ? (
                    <Link
                        href={users.next_page_url}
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
                title="Delete User"
                message={`Are you sure you want to delete "${selectedUser?.name}"? This action cannot be undone.`}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
            />
        </div>
    );
}

Users.layout = (page) => <MainLayout children={page} title="Users" />;