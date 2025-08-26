import { useEffect } from "react";
import { usePage, router } from "@inertiajs/react";
import toast from "react-hot-toast";
import { FaRegUserCircle } from "react-icons/fa";


import { NavigationMenu } from "../Components/NavigationMenu";

export default function MainLayout({ children, title }) {
    const { flash, auth } = usePage().props;
    // console.log('Flash messages:', flash);
    // console.log('Auth user:', auth.user);
    useEffect(() => {
        if (!auth.user) {
            router.visit('/login', { replace: true });
            return;
        }
        
        if (flash.success) {
            toast.success(flash.success);
            router.reload({ only: ['flash'] }); // Reload the page to reflect changes
        }
        if (flash.error) {
            toast.error(flash.error);
            router.reload({ only: ['flash'] }); // Reload the page to reflect changes
        }
    }, [flash]);
    
    return (
        <>
        <div className="flex min-h-screen bg-gray-100">
            {/* Sidebar Navigation */}
            {auth.user && <NavigationMenu />}

            {/* Content Area */}
            <div className="flex-1 flex flex-col lg:ml-64">
                <header className="bg-white p-3 shadow-md">
                    <title>{title}</title>
                    <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-semibold text-gray-800 ml-10 lg:ml-0">{title}</h1>
                    {auth.user && (
                        <div className="flex flex-col items-center text-center text-sm text-gray-600">
                            <FaRegUserCircle className=" w-6 h-6 mx-auto" />
                            <span className="text-gray-600">Hi, {auth.user.name}!</span>
                        </div>
                    )}
                    </div>
                </header>

                <main className="flex-1 p-6">
                    {children}
                </main>
            </div>
        </div>
        </>
    );
}