import { BiSolidBarChartAlt2 } from "react-icons/bi";
import { TbCoinTaka } from "react-icons/tb";
import { LuReceiptText, LuTriangleAlert } from "react-icons/lu";
import { IoIosCheckmarkCircleOutline } from "react-icons/io";
import { GoPackage } from "react-icons/go";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import MainLayout from "./Layouts/MainLayout";

export default function Dashboard({ items }) {
    console.log(items.chartData)
    const stats = [
        {
            title: "Today's Sales",
            value: `৳${items.todaysSales ?? 0}`,
            icon: <BiSolidBarChartAlt2 className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
        {
            title: `Today's Net ${items.todaysNetProfit < 0 ? 'Loss' : 'Profit'}`,
            value: `৳${Math.abs(items.todaysNetProfit) ?? 0}`,
            icon: <TbCoinTaka className={`w-6 h-6 ${items.todaysNetProfit < 0 ? 'text-red-600' : 'text-blue-600'}`} />,
            bg: `${items.todaysNetProfit < 0 ? 'bg-red-100' : 'bg-blue-100'}`,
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

            <div className="w-full h-96 p-4 bg-white rounded-2xl shadow">
                <h2 className="text-xl font-bold mb-4">Sales vs Cost vs Profit</h2>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={items.chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="sales" stroke="#8884d8" strokeWidth={2} />
                        <Line type="monotone" dataKey="cost" stroke="#ff7300" strokeWidth={2} />
                        <Line type="monotone" dataKey="net_profit" stroke="#82ca9d" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </>
    );
}

Dashboard.layout = (page) => <MainLayout children={page} title="Dashboard" />;
