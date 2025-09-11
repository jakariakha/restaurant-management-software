import { useForm } from "@inertiajs/react";
import { Link } from "@inertiajs/react";
import toast from "react-hot-toast";

import MainLayout from "../Layouts/MainLayout";
import { UpdateButton } from "../Components/UpdateButton";

const formItems = [
    { id: 1, label: 'Name', name: 'name', type: '', placeholder: 'Enter stock name', },
    { id: 2, label: 'Price', name: 'price', type: 'number', placeholder: 'Enter stock price', },
    { id: 3, label: 'Quantity', name: 'quantity', type: 'text', placeholder: 'Enter stock quantity', },
    { id: 4, label: 'Description', name: 'description', type: 'text', placeholder: 'Enter stock description', },
]

export default function EditStock({ stock }) {
    const { data, setData, post, processing, errors, setError, reset } = useForm({
        name: stock.name,
        price: stock.price,
        quantity: stock.quantity,
        description: stock.description,
        _method: 'put'
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/stocks/' + stock.id);
    }

    const isDisabled = !data.name;

    return (
        <div className="min-h-screen flex items-center bg-gray">
            <div className="p-10 w-full max-w-sm mx-auto border-1 border-gray-200 bg-white shadow-md rounded-lg">
                <div className="flex flex-col items-center">
                    <h1 className="mt-2 text-2xl font-bold">Edit Menu</h1>
                    <p className="font-light">Edit the menu details</p>
                </div>
                <form onSubmit={handleSubmit} className="mt-5 flex flex-col justify-center space-y-4">
                    {formItems.map((field, idx) => (
                        <div key={idx}>
                            <label htmlFor={field.name} className="mb-2 block">
                                {field.label}
                            </label>
                            <input
                                type={field.type == 'password' && showPassword ? "text" : field.type || "text"}
                                value={data[field.name]}
                                onChange={(e) => { setData(field.name, e.target.value); }}
                                placeholder={field.placeholder}
                                className="w-full px-3 py-3 border border-gray-300 bg-gray-50 rounded-md"
                            />
                        </div>

                    ))}
                    <div className="flex justify-center space-x-5">
                        <Link href="/stocks" className="flex justify-center items-center mt-4 p-3 w-64 text-white rounded-md bg-gray-400">Cancel</Link>
                        <UpdateButton processing={processing} isDisabled={isDisabled} />
                    </div>
                </form>
            </div>
        </div>
    );
}

EditStock.layout = (page) => <MainLayout children={page} title="Edit Stock" />;