import { useState } from "react";
import { useForm } from "@inertiajs/react";

import MainLayout from "./Layouts/MainLayout";

export default function Settings({ auth }) {
    const [activeTab, setActiveTab] = useState('profile');
    console.log(auth)
    const profileForm = useForm({
        name: auth.user?.name || '',
        email: auth.user?.email || '',
        mobile_number: auth.user?.mobile_number || '',
        address: auth.user?.address || '',
        _method: 'put', // Ensure the form uses PUT method for updates
    });
    console.log(profileForm.data)
    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
        _method: 'put', // Ensure the form uses PUT method for updates
    });

    const submitProfile = (e) => {
        e.preventDefault();
        profileForm.post('/settings/profile', {
            onSuccess: () => {
                // Handle success
            }
        });
    };

    const submitPassword = (e) => {
        e.preventDefault();
        passwordForm.post('/settings/password', {
            onSuccess: () => {
                passwordForm.reset();
            }
        });
    };

    const isDisabledPasswordSubmit = !passwordForm.data.current_password || !passwordForm.data.password || !passwordForm.data.password_confirmation;

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Change your Information</h1>

                {/* Tab Navigation */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
                    <div className="border-b border-gray-200">
                        <nav className="flex space-x-8 px-6">
                            <button
                                onClick={() => setActiveTab('profile')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'profile'
                                        ? 'border-[#6B7DFF] text-[#6B7DFF]'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                Profile Settings
                            </button>
                            <button
                                onClick={() => setActiveTab('security')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'security'
                                        ? 'border-[#6B7DFF] text-[#6B7DFF]'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                Security
                            </button>
                        </nav>
                    </div>

                    <div className="p-6">
                        {activeTab === 'profile' && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-6">Profile Information</h2>
                                <form onSubmit={submitProfile} className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            value={profileForm.data.name}
                                            onChange={e => profileForm.setData('name', e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6B7DFF] focus:border-transparent"
                                            placeholder="Enter your full name"
                                        />
                                        {profileForm.errors.name && (
                                            <p className="text-red-500 text-sm mt-1">{profileForm.errors.name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            value={profileForm.data.email}
                                            onChange={e => profileForm.setData('email', e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6B7DFF] focus:border-transparent"
                                            placeholder="Enter your email address"
                                        />
                                        {profileForm.errors.email && (
                                            <p className="text-red-500 text-sm mt-1">{profileForm.errors.email}</p>
                                        )}
                                    </div>

                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Email Address
                                        </label>
                                        <input
                                            type="text"
                                            value={profileForm.data.mobile_number}
                                            onChange={e => profileForm.setData('mobile_number', e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6B7DFF] focus:border-transparent"
                                            placeholder="Enter your mobile number"
                                        />
                                        {profileForm.errors.mobile_number && (
                                            <p className="text-red-500 text-sm mt-1">{profileForm.errors.mobile_number}</p>
                                        )}
                                    </div>

                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={profileForm.processing}
                                            className="bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-6 py-3 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium disabled:opacity-50"
                                        >
                                            {profileForm.processing ? 'Saving...' : 'Save Changes'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-6">Change Password</h2>
                                <form onSubmit={submitPassword} className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Current Password
                                        </label>
                                        <input
                                            type="password"
                                            value={passwordForm.data.current_password}
                                            onChange={e => passwordForm.setData('current_password', e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6B7DFF] focus:border-transparent"
                                            placeholder="Enter your current password"
                                        />
                                        {passwordForm.errors.current_password && (
                                            <p className="text-red-500 text-sm mt-1">{passwordForm.errors.current_password}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            New Password
                                        </label>
                                        <input
                                            type="password"
                                            value={passwordForm.data.password}
                                            onChange={e => passwordForm.setData('password', e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6B7DFF] focus:border-transparent"
                                            placeholder="Enter your new password"
                                        />
                                        {passwordForm.errors.password && (
                                            <p className="text-red-500 text-sm mt-1">{passwordForm.errors.password}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Confirm New Password
                                        </label>
                                        <input
                                            type="password"
                                            value={passwordForm.data.password_confirmation}
                                            onChange={e => passwordForm.setData('password_confirmation', e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6B7DFF] focus:border-transparent"
                                            placeholder="Confirm your new password"
                                        />
                                        {passwordForm.errors.password_confirmation && (
                                            <p className="text-red-500 text-sm mt-1">{passwordForm.errors.password_confirmation}</p>
                                        )}
                                    </div>

                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={passwordForm.processing || isDisabledPasswordSubmit}
                                            className="bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-6 py-3 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium disabled:opacity-50"
                                        >
                                            {passwordForm.processing ? 'Updating...' : 'Update Password'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

Settings.layout = (page) => <MainLayout children={page} title="Settings" />;