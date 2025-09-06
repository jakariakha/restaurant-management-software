import { useState, useEffect } from "react";
import { Link, useForm } from "@inertiajs/react";
import { router } from "@inertiajs/react";
import toast from "react-hot-toast";

import MainLayout from "../Layouts/MainLayout";

const formItems = [
    { id: 1, label: 'Member ID', name: 'member_id', type: 'text', placeholder: 'Enter member ID' },
    { id: 2, label: 'Name', name: 'name', type: 'text', placeholder: 'Enter name' },
    { id: 3, label: 'Email Address', name: 'email', type: 'email', placeholder: 'Enter email address' },
    { id: 4, label: 'Mobile Number', name: 'mobile_number', type: 'tel', placeholder: 'Enter mobile number' },
];

export default function AddMember() {
    const {data, setData, post, processing} = useForm({
        member_id: '',
        name: '',
        email: '',
        mobile_number: '',
        address: '',
    });


      const handleSubmit = (e) => {
        e.preventDefault();
        post('/members', {
            onError: (status) => {
                if (status === 429) {
                    toast.error('Too many login attempts. Please try again later.');
                }
            }
        });
    }


    const isDisabled = !data.member_id
        || !data.name
        || !data.email
        || !data.mobile_number
        || !data.address;

    return (
        <div className="min-h-screen p-5 flex items-center ">
            <div className="p-8 w-full max-w-2xl mx-auto border border-gray-200 bg-white shadow-md rounded-lg">
                <div className="flex flex-col items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Add Member</h1>
                    <p className="font-light text-gray-500">Create a new member</p>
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
                                        onChange={(e) => setData(item.name, e.target.value)}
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
                                        onChange={(e) => setData("address", e.target.value)}
                                        placeholder="Enter address"
                                        className="w-full px-4 py-3 border border-gray-300 bg-gray-50 rounded-md focus:ring-2 focus:ring-[#7A92FF] focus:border-[#7A92FF] outline-none transition-colors"
                                    />
                                </div>
                    </div>

               

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row justify-center gap-4 pt-6">
                        <Link href="/members"
                            className="px-8 py-3 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md transition-colors duration-200 font-medium"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={processing || isDisabled}
                            className=" px-8 py-3 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium disabled:opacity-50"   
                        >
                            {processing ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Adding...
                                </span>
                            ) : (
                                'Add Member'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

AddMember.layout = page => <MainLayout children={page} title={'Add Member'} />;
