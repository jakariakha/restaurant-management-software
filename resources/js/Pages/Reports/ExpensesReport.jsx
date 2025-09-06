import { useState } from "react";
import { router, Link } from "@inertiajs/react";
import { BiSolidBarChartAlt2 } from "react-icons/bi";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import MainLayout from "../Layouts/MainLayout";

export default function ExpensesReport({ expensesData }) {
    const [startDate, setStartDate] = useState(expensesData?.startDate ?? "");
    const [endDate, setEndDate] = useState(expensesData?.endDate ?? "");
    const [isApplying, setIsApplying] = useState(false);

    const stats = [
        {
            title: "Total Expenses",
            value: `৳${expensesData.totalExpenses ?? 0}`,
            icon: <BiSolidBarChartAlt2 className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
    ];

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

    // PDF download using jsPDF + autoTable
    const downloadPDF = () => {
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text("Expenses Report", 14, 20);
        doc.setFontSize(12);
        doc.text(`Date Range: ${startDate || "N/A"} - ${endDate || "N/A"}`, 14, 30);
        doc.text(`Total Expenses: ${expensesData.totalExpenses || 0}`, 14, 40);

        // Prepare table data
        const tableColumn = ["ID", "Name", "Amount", "Date"];
        const tableRows = expensesData.expenses.data.map(expense => [
            expense.id,
            expense.name || "N/A",
            `${expense.amount}`,
            expense.date ? new Date(expense.date).toLocaleDateString() : "N/A",
        ]);

        // Add table
        autoTable(doc, {
            startY: 50,
            head: [tableColumn],
            body: tableRows,
            theme: "grid",
            headStyles: { fillColor: [33, 150, 243] },
            alternateRowStyles: { fillColor: [240, 240, 240] },
        });

        doc.save(`Expenses_Report_${startDate || "start"}_${endDate || "end"}.pdf`);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Date Range Filter */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                        <label className="text-sm text-gray-600 font-medium">Start</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-150"
                        />
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                        <label className="text-sm text-gray-600 font-medium">End</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-150"
                        />
                    </div>
                    <button
                        onClick={applyDateRange}
                        disabled={isApplying || isDisabled}
                        className="mt-2 sm:mt-0 px-4 py-2 bg-indigo-400 text-white font-medium rounded-lg hover:bg-indigo-400 disabled:bg-indigo-300 transition duration-150"
                    >
                        {isApplying ? "Applying..." : "Apply"}
                    </button>
                </div>

                <button
                    onClick={downloadPDF}
                    className="mt-2 sm:mt-0 px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition duration-150"
                >
                    Download PDF
                </button>
            </div>

            {/* Stats Cards */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {stats.map((stat, index) => (
                    <div key={index} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
                        <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center`}>
                            {stat.icon}
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Expenses Table */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Expenses</h2>

                {/* Mobile View */}
                <div className="sm:hidden space-y-4">
                    {expensesData.expenses.data.map((expense) => (
                        <div key={expense.id} className="bg-white rounded-lg shadow p-4 border border-gray-100">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="text-lg font-bold text-gray-900 truncate">Expense #{expense.id}</h3>
                                <span className="text-xs text-gray-500">{new Date(expense.date).toLocaleDateString()}</span>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm text-gray-600">Name: <span className="font-semibold text-gray-900">{expense.name || 'N/A'}</span></p>
                                <p className="text-sm text-gray-600">Amount: <span className="font-semibold text-gray-900">৳{expense.amount}</span></p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Desktop View */}
                <div className="hidden sm:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-auto">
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
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{expense.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">৳{expense.amount}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{new Date(expense.date).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

ExpensesReport.layout = (page) => <MainLayout children={page} title="Expenses Report" />;
