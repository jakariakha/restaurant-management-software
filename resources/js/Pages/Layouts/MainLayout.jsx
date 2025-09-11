import { useEffect } from "react";
import { usePage, router } from "@inertiajs/react";
import toast from "react-hot-toast";
import { FaRegUserCircle } from "react-icons/fa";


import { SidebarMenu } from "../Components/SidebarMenu";

export default function MainLayout({ children, title }) {
    const { flash, auth } = usePage().props;
    console.log('Flash messages:', flash);
    // console.log('Auth user:', auth.user);
    useEffect(() => {
        document.title = title;
        if (!auth.user) {
            router.visit('/login', { replace: true });
            return;
        }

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

    return (
        <>
            <div className="bg-gray-100">
                {/* Sidebar Navigation */}
                {auth.user && <SidebarMenu />}

                {/* Content Area */}
                <div className="flex-1 flex flex-col lg:ml-64">
                    <header className="fixed top-0 left-0 right-0 z-10 bg-white p-3 shadow-md">
                        <div className="flex items-center justify-between">
                            <h1 className="text-2xl font-semibold text-gray-800 ml-13 lg:ml-0">{title}</h1>
                            {auth.user && (
                                <div className="flex flex-col items-center text-center text-sm text-gray-600">
                                    <FaRegUserCircle className="w-6 h-6 mx-auto" />
                                    <span>Hi, {auth.user.name}!</span>
                                </div>
                            )}
                        </div>
                    </header>

                    <main className="p-5 mt-20">
                        {children}
                    </main>
                </div>
            </div>
        </>
    );
}