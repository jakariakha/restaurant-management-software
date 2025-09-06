import { useState, useEffect } from "react";
import { useForm } from "@inertiajs/react";
import { Link, router } from "@inertiajs/react";
import toast from "react-hot-toast";
import { IoIosArrowDown } from "react-icons/io";

import MainLayout from "../Layouts/MainLayout";

const formItems = [
    { label: 'Item Name', name: 'name', placeholder: 'Enter item name' },
    { label: 'Image', name: 'image', type: 'file', placeholder: 'Upload item image' },
    { label: 'Menu', name: 'menu_id', type: 'options', placeholder: 'Select menu', icon: <IoIosArrowDown /> },
    { label: 'Category', name: 'category_id', type: 'options', placeholder: 'Select category', icon: <IoIosArrowDown /> },
    { label: 'Cost Price', name: 'cost_price', type: 'number', placeholder: 'Enter cost price' },
    { label: 'Selling Price', name: 'selling_price', type: 'number', placeholder: 'Enter Selling Price' },
    { label: 'Quantity', name: 'quantity', type: 'number', placeholder: 'Enter quantity' },
    { label: 'Description', name: 'description', type: 'textarea', placeholder: 'Enter item description' },
];

export default function EditItem({ item, menus, categories }) {
    // console.log(item);
    const { data, setData, post, processing, errors, setError, reset } = useForm({
        name: item.name,
        image: null,
        menu_id: item.menu_id,
        category_id: item.category_id,
        cost_price: item.cost_price,
        selling_price: item.selling_price,
        quantity: item.quantity,
        description: item.description,
        _method: 'put'
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        parseInt(data.menu_id);
        parseInt(data.category_id);
        parseInt(data.purchase_price);
        parseInt(data.selling_price);
        parseInt(data.quantity);
        console.log('/items/' + item.id);
        post('/items/' + item.id, {
            forceFormData: true,
        });
    }




    //   useEffect(() => {
    //     if (errors.email) toast.error(errors.email);
    // }, [errors]);

    const isDisabled = !data.name || !data.menu_id || !data.category_id || !data.cost_price || !data.selling_price || !data.quantity;

    return (
        <>
            <div className="min-h-screen p-5 flex items-center bg-gray">
                <div className="p-8 w-sm md:w-2xl mx-auto border-1 border-gray-200 bg-white shadow-md rounded-lg">
                    <div className="flex flex-col items-center">
                        <h1 className="text-2xl font-bold">Edit Item</h1>
                        <p className="font-light text-gray-400">Edit the item details</p>
                    </div>
                    <form onSubmit={handleSubmit} className="mt-5 flex flex-col justify-center space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {formItems.map((item, idx) => (
                                <div key={idx}>
                                    <label htmlFor={item.name} className="mb-2 block">
                                        {item.label}
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2">
                                            {item.icon}
                                        </span>
                                        {item.type === 'options' ? (
                                            <div className="relative">

                                                <select
                                                    value={data[item.name]}
                                                    onChange={(e) => { setData(item.name, e.target.value); setError(item.name, null); }}
                                                    className="w-full px-4 pr-8 py-3 border border-gray-300 bg-gray-50 rounded-md"
                                                >
                                                    <option value="">{item.placeholder}</option>
                                                    {item.name === 'menu_id' && menus?.map((menu) => (
                                                        <option key={menu.id} value={menu.id}>{menu.name}</option>
                                                    ))}
                                                    {item.name === 'category_id' && categories?.map((category) => (
                                                        <option key={category.id} value={category.id}>{category.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        ) : item.type === 'file' ? (
                                            <>
                                                <input
                                                    type={item.type}
                                                    accept="image/*"
                                                    onChange={(e) => { setData(item.name, e.target.files[0]); setError(item.name, null); }}
                                                    placeholder={item.placeholder}
                                                    className={`w-full px-4 ${item.type === 'textarea' ? 'py-7' : 'py-3'} border border-gray-300 bg-gray-50 rounded-md`}
                                                />
                                                <p className="text-sm mt-1">Max file size: 5MB</p>
                                            </>
                                        ) : (
                                            (<input
                                                type={item.type || "text"}
                                                value={data[item.name] ?? ''}
                                                onChange={(e) => { setData(item.name, e.target.value); setError(item.name, null); }}
                                                placeholder={item.placeholder}
                                                className={`w-full px-4 ${item.type === 'textarea' ? 'py-7' : 'py-3'} border border-gray-300 bg-gray-50 rounded-md`}
                                            />)
                                        )}
                                    </div>
                                </div>

                            ))}
                        </div>
                        <div className="flex justify-center space-x-5">
                            <Link href={'/items'} className="flex justify-center items-center mt-4 p-3 w-64 text-white rounded-md bg-gray-400">Cancel</Link>
                            <button type="submit" disabled={processing || isDisabled} className={`mt-4 p-3 w-64 text-white rounded-md ${processing || isDisabled ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#7A92FF]'}`}>Add</button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}

EditItem.layout = (page) => <MainLayout children={page} title="Edit Item" />;