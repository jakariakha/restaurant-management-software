import { use, useEffect } from "react";

export default function Error ({ status, message }) {
    const goBack = () => {
        window.history.back();
    };

    // Set the page title
    useEffect(() => {
        document.title = `${status} - Error`;
    }, []);

    return (
        <>
         <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
            <div className="w-full bg-white shadow-lg rounded-lg p-8 max-w-md text-center">
                <h1 className="text-6xl font-bold text-red-600">{status}</h1>
                <h2 className="mt-4 text-2xl font-semibold text-gray-800">Oops!</h2>
                <p className="mt-2 text-gray-600">{message}</p>
                <button
                    onClick={goBack}
                    className="mt-6 inline-block bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700 transition"
                >
                    Go back
                </button>
            </div>
        </div>
        </>
    );
}