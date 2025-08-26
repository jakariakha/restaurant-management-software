import { useState, useEffect } from "react";
import { router } from "@inertiajs/react";
import toast from "react-hot-toast";

import MainLayout from "../Layouts/MainLayout";

const formItems = [
    { id: 1, label: 'Name', name: 'name', type: 'text', placeholder: 'Enter name' },
    { id: 2, label: 'Email Address', name: 'email', type: 'email', placeholder: 'Enter email address' },
    { id: 3, label: 'Mobile Number', name: 'mobile_number', type: 'tel', placeholder: 'Enter mobile number' },
    { id: 4, label: 'Address', name: 'address', type: 'text', placeholder: 'Enter address' },
    { id: 5, label: 'Password', name: 'password', type: 'password', placeholder: 'Enter password' },
];

export default function EditUser({ user }) {

    user.permissions.map((permission) => {
        console.log(permission.name);
    });
        const [data, setData] = useState({
        name: user.name,
        email: user.email,
        mobile_number: user.mobile_number,
        address: user.address,
        password: '',
        role: {
            admin: user.roles[0].name === 'admin',
            staff: user.roles[0].name === 'staff',
        },
        permissions: {
            item: {
                create: user.permissions.some(permission => permission.name === 'create_item'),
                view: user.permissions.some(permission => permission.name === 'view_item'),
                update: user.permissions.some(permission => permission.name === 'update_item'),
                delete: user.permissions.some(permission => permission.name === 'delete_item'),
            },
            order: {
                create: user.permissions.some(permission => permission.name === 'create_order'),
                view: user.permissions.some(permission => permission.name === 'view_order'),
                update: user.permissions.some(permission => permission.name === 'update_order'),
                delete: user.permissions.some(permission => permission.name === 'delete_order'),
            },
            staff: {
                create: user.permissions.some(permission => permission.name === 'create_staff'),
                view: user.permissions.some(permission => permission.name === 'view_staff'),
                update: user.permissions.some(permission => permission.name === 'update_staff'),
                delete: user.permissions.some(permission => permission.name === 'delete_staff'),
            },
        },
        _method: 'PUT'
    });

    const [processing, setProcessing] = useState(false);
    console.log(data.permissions)
    const handleChange = (name, value) => {
        setData(prev => ({ ...prev, [name]: value }));
    };

    const handleRoleChange = (role) => {
        setData(prev => ({
            ...prev,
            role: {
                'admin': role === 'admin',
                'staff': role === 'staff'
            }
        }));
    };

    const handlePermissionChange = (section, perm, checked) => {
        setData(prev => ({
            ...prev,
            permissions: {
                ...prev.permissions,
                [section]: { ...prev.permissions[section], [perm]: checked }
            }
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setProcessing(true);

        setTimeout(() => {
            console.log('Form data:', data);
            router.post('/users/' + user.id, data);
            handleFormReset();
            setProcessing(false);
        }, 1000);
    };

    const handleGeneratePassword = () => {
        const generatedPassword = Math.random().toString(36).slice(-10) + Math.random().toString(36).slice(-5).toUpperCase();
        setData(prev => ({ ...prev, password: generatedPassword }));
    };

    const handleFormReset = () => {
        // Reset form
        // setData({
        //     first_name: '',
        //     last_name: '',
        //     email: '',
        //     mobile_number: '',
        //     address: '',
        //     password: '',
        //     role: {
        //         admin: false,
        //         staff: false
        //     },
        //     permissions: {
        //         order: { create: false, view: false, update: false, delete: false },
        //         item: { create: false, view: false, update: false, delete: false },
        //         staff: { create: false, view: false, update: false, delete: false },
        //     }
        // });
    };

    const isDisabled = !data.name
        || !data.email
        || !data.mobile_number
        || !data.address
        || (!data.role.admin && !data.role.staff)
        || (Object.values(data.permissions.order).every(v => !v)
            && Object.values(data.permissions.item).every(v => !v)
            && Object.values(data.permissions.staff).every(v => !v));

    return (
        <div className="min-h-screen p-5 flex items-center ">
            <div className="p-8 w-full max-w-2xl mx-auto border border-gray-200 bg-white shadow-md rounded-lg">
                <div className="flex flex-col items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Add User</h1>
                    <p className="font-light text-gray-500">Create a new user</p>
                </div>

                <div className="mb-2 text-lg font-semibold text-gray-800">
                    <h1 className="font-bold">Personal Information</h1>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {formItems.map((item) => (
                            <div key={item.id}>
                                <label htmlFor={item.name} className="block text-sm font-medium text-gray-700 mb-2">
                                    {item.label}
                                </label>
                                <div className="relative">
                                    <input
                                        id={item.name}
                                        type="text"
                                        value={data[item.name]}
                                        onChange={(e) => handleChange(item.name, e.target.value)}
                                        placeholder={item.placeholder}
                                        className="w-full px-4 py-3 border border-gray-300 bg-gray-50 rounded-md focus:ring-2 focus:ring-[#7A92FF] focus:border-[#7A92FF] outline-none transition-colors"
                                    />
                                    {item.type === 'password' && (
                                        <div className="flex justify-end mt-2">
                                            <button
                                                type="button"
                                                onClick={handleGeneratePassword}
                                                className="text-sm text-[#7A92FF] hover:text-[#7A92FF]cursor-pointer font-medium"
                                            >
                                                Generate Password
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Role & Permissions */}
                    <div className="border-t pt-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Role & Permissions</h3>

                        {/* Role Selection */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-3">Role</label>
                            <div className="flex gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.role.admin}
                                        onChange={() => handleRoleChange('admin')}
                                        className="w-4 h-4 text-[#7A92FF]border-gray-300 rounded focus:ring-[#7A92FF]"
                                    />
                                    <span className="text-sm text-gray-700">Admin</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.role.staff}
                                        onChange={() => handleRoleChange('staff')}
                                        className="w-4 h-4 text-[#7A92FF]border-gray-300 rounded focus:ring-[#7A92FF]"
                                    />
                                    <span className="text-sm text-gray-700">Staff</span>
                                </label>
                            </div>
                        </div>

                        {/* Permissions */}
                        <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-700">Permissions</label>
                            {['item', 'order', 'staff'].map((section) => (
                                <div key={section} className="border border-gray-200 rounded-lg p-4">
                                    <h4 className="font-medium text-gray-800 mb-3 capitalize">{section} Management</h4>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                        {['create', 'view', 'update', 'delete'].map((perm) => (
                                            <label key={perm} className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={data.permissions[section][perm]}
                                                    onChange={(e) => handlePermissionChange(section, perm, e.target.checked)}
                                                    className="w-4 h-4 text-[#7A92FF]border-gray-300 rounded focus:ring-[#7A92FF]"
                                                />
                                                <span className="text-sm text-gray-700 capitalize">{perm}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row justify-center gap-4 pt-6">
                        <button
                            type="button"
                            className="px-8 py-3 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md transition-colors duration-200 font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing || isDisabled}
                            className={`px-8 py-3 text-white rounded-md font-medium transition-all duration-200 ${processing || isDisabled
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-[#7A92FF] hover:bg-[#7A92FF]focus:ring-2 focus:ring-[#7A92FF] focus:ring-offset-2'
                                }`}
                        >
                            {processing ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Adding...
                                </span>
                            ) : (
                                'Edit User'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

EditUser.layout = page => <MainLayout children={page} title={'Edit User'} />;
