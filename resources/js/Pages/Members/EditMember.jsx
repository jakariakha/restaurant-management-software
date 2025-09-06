import { useState, useEffect } from "react";
import { useForm } from "@inertiajs/react";
import { router, Link } from "@inertiajs/react";
import toast from "react-hot-toast";

import MainLayout from "../Layouts/MainLayout";

const formItems = [
    { id: 0, label: 'Member ID', name: 'member_id', type: 'text', placeholder: 'Enter member ID' },
    { id: 1, label: 'Name', name: 'name', type: 'text', placeholder: 'Enter name' },
    { id: 2, label: 'Email Address', name: 'email', type: 'email', placeholder: 'Enter email address' },
    { id: 3, label: 'Mobile Number', name: 'mobile_number', type: 'tel', placeholder: 'Enter mobile number' },
];

export default function EditMember({ member }) {
    const { data, setData, put, processing } = useForm({
        member_id: member.member_id,
        name: member.name,
        email: member.email,
        mobile_number: member.mobile_number,
        address: member.address,
    });

    console.log(data.permissions)
    const handleChange = (name, value) => {
        setData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        put(`/members/${member.id}`, {
            onError: (status) => {
                if (status === 429) {
                    toast.error('Too many login attempts. Please try again later.');
                }
            }
        });

    };

    const isDisabled = !data.member_id
    !data.name
        || !data.email
        || !data.mobile_number
        || !data.address

    return (
        <div className="min-h-screen p-5 flex items-center ">
            <div className="p-8 w-full max-w-2xl mx-auto border border-gray-200 bg-white shadow-md rounded-lg">
                <div className="flex flex-col items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Edit Member</h1>
                    <p className="font-light text-gray-500">Edit the member information</p>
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
                                </div>
                            </div>
                        ))}
                    </div>

                    <div>
                        <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                            Address
                        </label>
                        <div className="relative">
                            <input
                                id="address"
                                type="text"
                                value={data.address}
                                onChange={(e) => handleChange("address", e.target.value)}
                                placeholder="Enter address"
                                className="w-full px-4 py-3 border border-gray-300 bg-gray-50 rounded-md focus:ring-2 focus:ring-[#7A92FF] focus:border-[#7A92FF] outline-none transition-colors"
                            />
                        </div>
                    </div>


                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row justify-center gap-4 pt-6">
                        <Link
                            href="/members"
                            className="px-8 py-3 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md transition-colors duration-200 font-medium"
                        >
                            Cancel
                        </Link>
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
                                'Edit Member'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

EditMember.layout = page => <MainLayout children={page} title={'Edit Member'} />;
