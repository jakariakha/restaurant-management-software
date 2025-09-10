import { useState, useEffect } from "react";
import { useForm } from "@inertiajs/react";
import { usePage } from "@inertiajs/react";
import toast from "react-hot-toast";

import { LuLock, LuEye, LuEyeOff } from "react-icons/lu";

const formItems = [
    { id: 1, label: 'Password', name: 'password', type: 'password', placeholder: 'Enter your password', icon: <LuLock /> },
    { id: 2, label: 'Confirm Password', name: 'password_confirmation', type: 'password', placeholder: 'Confirm your password', icon: <LuLock /> },
];

export default function ResetPasswordForm({ token }) {
    const urlParams = new URLSearchParams(window.location.search);
    const { data, setData, post, processing, errors, setError, reset } = useForm({
        email: urlParams.get('email') || '',
        password: '',
        password_confirmation: '',
        token: token || ''
    });
    console.log(data);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/reset-password', {
            onSuccess: () => {
                reset();
            },
            onError: (status) => {
                if (status === 429) {
                    toast.error('Too many login attempts. Please try again later.');
                }
            }
        });
    }

    const { flash } = usePage().props;

    useEffect(() => {
        document.title = "Reset Password";
        if (flash.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    const isDisabled = !data.password.trim() || !data.password_confirmation.trim() || data.password.trim() !== data.password_confirmation.trim() || !(data.password.trim().length > 7 && data.password.trim().length < 17);

    return (
            <div className="min-h-screen flex items-center bg-gray">
                <div className="p-10 w-full max-w-sm mx-auto border-1 border-gray-200 bg-white shadow-md rounded-lg">
                    <div className="flex flex-col items-center">
                        <h1 className="mt-2 text-2xl font-bold">Reset Password</h1>
                        <p className="font-light">Enter your new password</p>
                    </div>
                    <form onSubmit={handleSubmit} className="mt-5 flex flex-col justify-center space-y-4">
                        {formItems.map((field, idx) => (
                            <div key={idx}>
                                <label htmlFor={field.name} className="mb-2 block">
                                    {field.label}
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2">
                                        {field.icon}
                                    </span>

                                    <input
                                        type={field.type == 'password' && showPassword ? "text" : field.type || "text"}
                                        value={data[field.name]}
                                        onChange={(e) => { setData(field.name, e.target.value); }}
                                        placeholder={field.placeholder}
                                        className="w-full px-8 py-3 border border-gray-300 bg-gray-50 rounded-md"
                                    />
                                    {field.type === 'password' && (
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 flex items-center px-3"
                                        >
                                            {showPassword ? <LuEyeOff /> : <LuEye />}
                                        </button>
                                    )}
                                </div>
                            </div>

                        ))}
                        <button 
                            type="submit"
                            disabled={processing || isDisabled}
                            className="bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-6 py-3 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium disabled:opacity-50"
                        >
                            {processing ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                </div>
            </div>
    );
}

