import { useForm } from "@inertiajs/react";
import { Link } from "@inertiajs/react";
import toast from "react-hot-toast";

import MainLayout from "../Layouts/MainLayout";
import { UpdateButton } from "../Components/UpdateButton";

const formItems = [
    { label: 'Name', name: 'name', type: '', placeholder: 'Enter expense name', },
    { label: 'Amount', name: 'amount', type: 'number', placeholder: 'Enter expense amount' },
    { label: 'Date', name: 'date', type: 'date', placeholder: 'Select date' },
];

export default function EditExpense({ expense }) {
    // Format the date to YYYY-MM-DD
    const formatDate = (dateString) => {
        if (!dateString) return "";
        return dateString.split(' ')[0];
    };
    const { data, setData, put, processing } = useForm({
        name: expense.name,
        amount: expense.amount,
        date: formatDate(expense.date),
        _method: 'put'
    });
    
    const handleSubmit = (e) => {
        e.preventDefault();
        put(`/expenses/${expense.id}`);
    };

    const isDisabled = !data.name || !data.amount || !data.date;

    return (
        <div className="min-h-screen flex items-center bg-gray-50">
            <div className="p-10 w-full max-w-sm mx-auto border-1 border-gray-200 bg-white shadow-md rounded-lg">
                <div className="flex flex-col items-center">
                    <h1 className="mt-2 text-2xl font-bold">Edit Expense</h1>
                    <p className="font-light">Edit the expense details</p>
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
                        <Link href="/expenses" className="flex justify-center items-center mt-4 p-3 w-64 text-white rounded-md bg-gray-400">Cancel</Link>
                        <UpdateButton processing={processing} isDisabled={isDisabled} />
                    </div>
                </form>
            </div>
        </div>
    );
}

EditExpense.layout = (page) => <MainLayout children={page} title="Edit Expense" />;