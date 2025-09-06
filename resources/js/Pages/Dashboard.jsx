import { BiSolidBarChartAlt2 } from "react-icons/bi";
import { TbCoinTaka } from "react-icons/tb";
import { LuReceiptText, LuTriangleAlert } from "react-icons/lu";
import { IoIosCheckmarkCircleOutline } from "react-icons/io";
import { GoPackage } from "react-icons/go";

import MainLayout from "./Layouts/MainLayout";

export default function Dashboard({ items }) {
    const stats = [
        {
            title: "Today's Sales",
            value: `৳${items.todaysSales ?? 0}`,
            icon: <BiSolidBarChartAlt2 className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
        {
            title: "Today's Profit",
            value: `৳${items.todaysProfit ?? 0}`,
            icon: <TbCoinTaka className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
        {
            title: "Today's Orders",
            value: items.todaysOrders ?? 0,
            icon: <LuReceiptText className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
        {
            title: "Total Items",
            value: items.total ?? 0,
            icon: <GoPackage className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
        {
            title: "In Stock",
            value: items.inStock ?? 0,
            icon: <IoIosCheckmarkCircleOutline className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
        {
            title: "Low Stock",
            value: items.lowStock ?? 0,
            icon: <LuTriangleAlert className="w-6 h-6 text-red-600" />,
            bg: "bg-red-100",
        },
    ];

    return (
        <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {stats.map((stat, index) => (
                    <div
                        key={index}
                        className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
                    >
                        <div className="flex items-center">
                            <div
                                className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center`}
                            >
                                {stat.icon}
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}

Dashboard.layout = (page) => <MainLayout children={page} title="Dashboard" />;
