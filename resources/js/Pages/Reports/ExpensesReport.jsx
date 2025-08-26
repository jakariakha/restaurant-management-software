import { useState } from "react";
import { router, Link } from "@inertiajs/react";
import { BiSolidBarChartAlt2 } from "react-icons/bi";


import MainLayout from "../Layouts/MainLayout";


export default function ExpensesReport({ expensesData }) {
    console.log('Expenses Data:', expensesData);

    const stats = [
        {
            title: "Total Expenses",
            value: `৳${expensesData.totalExpenses ?? 0}`,
            icon: <BiSolidBarChartAlt2 className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
    ];

    const [startDate, setStartDate] = useState(expensesData?.startDate ?? "");
    const [endDate, setEndDate] = useState(expensesData?.endDate ?? "");
    const [isApplying, setIsApplying] = useState(false);

    const applyDateRange = () => {
        if (!startDate || !endDate) {
            alert("Please select both start and end dates.");
            return;
        }
        if (new Date(startDate) > new Date(endDate)) {
            alert("Start date cannot be later than end date.");
            return;
        }

        setIsApplying(true);
        router.get(
            "/reports/expenses",
            { start_date: startDate, end_date: endDate },
            {
                preserveState: true,
                onFinish: () => setIsApplying(false),
            }
        );
    };

    const isDisabled = !startDate || !endDate;

    return (
        <>
            {/* Date Range Filter */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-center gap-6">
                {/* Date Filter Section */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    {/* Start Date */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                        <label className="text-sm text-gray-600 font-medium">Start</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-150"
                        />
                    </div>

                    {/* End Date */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                        <label className="text-sm text-gray-600 font-medium">End</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-150"
                        />
                    </div>

                    {/* Apply Button */}
                    <button
                        onClick={applyDateRange}
                        disabled={isApplying || isDisabled}
                        className="mt-2 sm:mt-0 px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 transition duration-150"
                    >
                        {isApplying ? "Applying..." : "Apply"}
                    </button>
                </div>
            </div>


            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 sm:flex sm:justify-center">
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

            {/* Expenses */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Expenses</h2>
                {/* Mobile View */}
                <div className="sm:hidden space-y-4">
                    {expensesData.expenses.data.map((expense) => (
                        <div
                            key={expense.id}
                            className="bg-white rounded-lg shadow p-4 border border-gray-100"
                        >
                            {/* Expense Header */}
                            <div className="flex justify-between items-center mb-2">
                                <h2 className="text-lg font-bold text-gray-900 truncate">Expense #{expense.id}</h2>
                            </div>
                            <p className="text-xs text-gray-500 mb-2">
                                {new Date(expense.date).toLocaleDateString()}
                            </p>

                            {/* Expense Details */}
                            <div className="space-y-1 mb-3">
                                <p className="text-sm text-gray-600">Name: <span className="font-semibold text-gray-900">{expense.name || 'N/A'}</span></p>
                                <p className="text-sm text-gray-600">Amount: <span className="font-semibold text-gray-900">৳{expense.amount}</span></p>
                            </div>

                            
                        </div>
                    ))}
                </div>


                {/* Desktop View */}
                <div className="hidden sm:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {expensesData.expenses.data.map((expense) => (
                                    <tr key={expense.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{expense.name}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">৳{expense.amount}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {expense.date ? new Date(expense.date).toLocaleDateString() : 'N/A'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>


                {/* Pagination */}
                <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-gray-700">
                        Showing <span className="font-medium">{expensesData.expenses.from}</span> to <span className="font-medium">{expensesData.to}</span> of{' '}
                        <span className="font-medium">{expensesData.expenses.total}</span> results
                    </div>

                    <div className="flex items-center gap-2">
                        {expensesData.expenses.prev_page_url ? (
                            <Link
                                href={expensesData.expenses.prev_page_url}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Previous
                            </Link>
                        ) : (
                            <span className="px-4 py-2 text-sm font-medium text-gray-400 bg-gray-100 border border-gray-200 rounded-lg cursor-not-allowed">
                                Previous
                            </span>
                        )}

                        <span className="px-3 py-2 text-sm text-gray-700">
                            Page {expensesData.expenses.current_page} of {expensesData.expenses.last_page}
                        </span>

                        {expensesData.expenses.next_page_url ? (
                            <Link
                                href={expensesData.expenses.next_page_url}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Next
                            </Link>
                        ) : (
                            <span className="px-4 py-2 text-sm font-medium text-gray-400 bg-gray-100 border border-gray-200 rounded-lg cursor-not-allowed">
                                Next
                            </span>
                        )}
                    </div>
                </div>

            </div>
        </>
    );
}

ExpensesReport.layout = (page) => <MainLayout children={page} title="Expenses Report" />;
