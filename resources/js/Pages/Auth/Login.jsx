import { useState, useEffect } from "react";
import { useForm, usePage, router } from "@inertiajs/react";
import toast from "react-hot-toast";

import { RiRestaurantLine } from "react-icons/ri";
import { MdOutlineMail } from "react-icons/md";
import { LuLock, LuEye, LuEyeOff } from "react-icons/lu";

const formItems = [
    { id: 1, label: 'Email', name: 'email', type: '', placeholder: 'Enter your email', icon: <MdOutlineMail /> },
    { id: 2, label: 'Password', name: 'password', type: 'password', placeholder: 'Enter your password', icon: <LuLock /> },
];

export default function Login() {  
    const { data, setData, post, processing, reset } = useForm({
        email: '',
        password: '',
        remember: false
    });

    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/login', {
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
        document.title = "Login";

        const clearFlash = () => {
            router.reload({ only: ['flash'] }); // Reload the page to reflect changes
        }

        if (flash.success) {
            toast.success(flash.success);
            clearFlash();
        }

        if (flash.error) {
            toast.error(flash.error);
            clearFlash();
        }

    }, [flash]);

    // useEffect(() => {
    //     if (window.location.pathname.includes('reset-password')) {
    //         window.history.replaceState({}, document.title, "/login");
    //     }
    // }, []);

    const isDisabled = !data.email.trim() || !data.password.trim() || !(data.password.trim().length > 7 && data.password.trim().length < 17) || !(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()));

    return (
            <div className="min-h-screen flex items-center bg-gray">
                <div className="p-10 w-full max-w-sm mx-auto border-1 border-gray-200 bg-white shadow-md rounded-lg">
                    <div className="flex flex-col items-center">
                        <RiRestaurantLine className="w-10 h-10 text-[#7A92FF]" />
                        <h1 className="mt-2 text-2xl font-bold">House Full Bofia</h1>
                        <p className="font-light">Log in to your account</p>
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
                        <div className="flex justify-between">
                            <label className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={e => setData('remember', e.target.checked)}
                                    className="w-4 h-4 border-gray-300"
                                />
                                <span>Remember me</span>
                            </label>
                            <a href="/forgot-password" className="text-blue-500">Forgot Password?</a>

                        </div>
                        <button 
                            type="submit"
                            disabled={processing || isDisabled}
                            className="bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-6 py-3 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium disabled:opacity-50"
                        >
                            Log in
                        </button>
                    </form>
                </div>
            </div>
    );
}

