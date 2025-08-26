import { Link } from "@inertiajs/react";
import MainLayout from "../Layouts/MainLayout";

export default function OrderDetails({ order }) {
    console.log('Order Details:', order);

    return (
        <div className="min-h-screen bg-gray-50 p-4 lg:p-8">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-xl font-bold text-gray-900 mb-1">Order #{order.id}</h1>
                    <p className="text-sm text-gray-600">Order details and items</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Order Items */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
                            <h2 className="text-base font-semibold text-gray-900 mb-3">
                                Items ({order.order_items.length})
                            </h2>
                            
                            <div className="space-y-2">
                                {order.order_items.map(item => (
                                    <div key={item.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                                        <div>
                                            <h3 className="text-sm font-medium text-gray-900">{item.item.name}</h3>
                                            <p className="text-xs text-gray-500">৳{item.price} × {item.quantity}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-semibold text-gray-900">৳{(item.price * item.quantity)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            
                            {/* Total */}
                            <div className="mt-4 pt-3 border-t">
                                <div className="flex justify-between items-center">
                                    <span className="text-base font-semibold text-gray-900">Total</span>
                                    <span className="text-lg font-bold text-gray-900">৳{parseInt(order.total)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Order Info */}
                    <div className="space-y-4">
                        {/* Order Details */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
                            <h3 className="text-sm font-semibold text-gray-900 mb-3">Order Details</h3>
                            <div className="space-y-2 text-xs">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Order ID</span>
                                    <span className="font-medium">#{order.id}</span>
                                </div>
                            </div>
                        </div>

                        {/* Staff */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
                            <h3 className="text-sm font-semibold text-gray-900 mb-3">Order</h3>
                            <div className="space-y-2">
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Created by</p>
                                    <p className="text-sm font-medium text-gray-900">{order.created_by.name}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Assigned to</p>
                                    <p className="text-sm font-medium text-gray-900">{order.staff.name}</p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
                            <h3 className="text-sm font-semibold text-gray-900 mb-3">Actions</h3>
                            <Link href={'/orders'} className="flex justify-center w-full bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 px-3 rounded text-sm font-medium transition-colors">
                                Back to Orders
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

OrderDetails.layout = (page) => ( <MainLayout children={page} /> );