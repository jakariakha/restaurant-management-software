import { useState } from "react";
import { router } from "@inertiajs/react";
import { BiSolidBarChartAlt2 } from "react-icons/bi";
import { TbCoinTaka, TbCash } from "react-icons/tb";
import { LuReceiptText } from "react-icons/lu";
import { GoPackage } from "react-icons/go";
import { IoWalletOutline } from "react-icons/io5";
import jsPDF from "jspdf";
import autoTable from 'jspdf-autotable';

import MainLayout from "../Layouts/MainLayout";


export default function SalesReport({ salesData }) {
    console.log('Sales Data:', salesData);

    const stats = [
        {
            title: "Total Sales",
            value: `৳${salesData.totalSales ?? 0}`,
            icon: <BiSolidBarChartAlt2 className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
        {
            title: "Total Profit",
            value: `৳${salesData.totalProfit ?? 0}`,
            icon: <TbCoinTaka className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
        {
            title: "Total Orders",
            value: salesData.totalOrders ?? 0,
            icon: <LuReceiptText className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
        {
            title: "Total Items Sold",
            value: salesData.totalItemsSold ?? 0,
            icon: <GoPackage className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
        {
            title: "Cash Payments",
            value: salesData.totalCashPayments ?? 0,
            icon: <TbCash className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        },
        {
            title: "Mobile Banking Payments",
            value: salesData.totalMobileBankingPayments ?? 0,
            icon: <IoWalletOutline className="w-6 h-6 text-blue-600" />,
            bg: "bg-blue-100",
        }
    ];

    const [startDate, setStartDate] = useState(salesData?.startDate ?? "");
    const [endDate, setEndDate] = useState(salesData?.endDate ?? "");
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
            "/reports/sales",
            { start_date: startDate, end_date: endDate },
            {
                preserveState: true,
                onFinish: () => setIsApplying(false),
            }
        );
    };

    const isDisabled = !startDate || !endDate;

        // Generate PDF
const generatePdf = () => {
    const doc = new jsPDF();

    // Title & Date Range
    doc.setFontSize(16);
    doc.text("Sales Report", 14, 20);
    doc.setFontSize(12);
    doc.text(`Date Range: ${startDate || "N/A"} - ${endDate || "N/A"}`, 14, 28);

    // Summary BEFORE table
    doc.text(`Total Sales: ${salesData.totalSales}`, 14, 38);
    doc.text(`Total Profit: ${salesData.totalProfit}`, 14, 44);
    doc.text(`Total Orders: ${salesData.totalOrders}`, 14, 50);
    doc.text(`Total Items Sold: ${salesData.totalItemsSold}`, 14, 56);

    // Table
    const tableColumn = ["Item Name", "Quantity Sold", "Total", "Profit"];
    const tableRows = salesData.itemsSold.data.map(item => [
        item.name,
        item.total_quantity_per_item,
        item.total_per_item,
        item.profit_per_item,
    ]);

    autoTable(doc, {
        startY: 65, // leave space for summary above
        head: [tableColumn],
        body: tableRows,
        theme: "grid",
        headStyles: { fillColor: [33, 150, 243] },
        alternateRowStyles: { fillColor: [240, 240, 240] },
    });

    doc.save(`Sales_Report_${startDate || "all"}_to_${endDate || "all"}.pdf`);
};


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
                        className="mt-2 sm:mt-0 px-4 py-2 bg-indigo-400 text-white font-medium rounded-lg hover:bg-indigo-400 disabled:bg-indigo-300 transition duration-150"
                    >
                        {isApplying ? "Applying..." : "Apply"}
                    </button>
                    {/* Generate PDF Button */}
                    <button
                        onClick={generatePdf}
                        disabled={salesData.itemsSold.data.length === 0}
                        className="mt-2 sm:mt-0 px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:bg-green-300 transition duration-150"
                    >
                        Generate PDF
                    </button>
                </div>
            </div>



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


{/* Sales Report */}
<div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    {/* Header */}
    <div className="mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sales Report</h1>
          <p className="text-gray-600 mt-1">Overview of sales performance</p>
        </div>
      </div>
    </div>

    {/* Mobile View */}
    <div className="sm:hidden space-y-4">
      {salesData.itemsSold.data.map((sale) => (
        <div
          key={sale.id}
          className="bg-white rounded-lg shadow p-4 border border-gray-100"
        >
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-bold text-gray-900 truncate">
              {sale.name}
            </h2>
          </div>
          <div className="space-y-1 mb-3">
            <p className="text-sm text-gray-600">
              Quantity Sold:{' '}
              <span className="font-semibold text-gray-900">{sale.total_quantity_per_item}</span>
            </p>
               <p className="text-sm text-gray-600">
              Total:{' '}
              <span className="font-semibold text-gray-900">৳{sale.total_per_item}</span>
            </p>
            <p className="text-sm text-gray-600">
              Profit:{' '}
              <span className="font-semibold text-gray-900">৳{sale.profit_per_item}</span>
            </p>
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
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Item Name
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Quantity Sold
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Profit
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {salesData.itemsSold.data.map((sale) => (
              <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {sale.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {sale.total_quantity_per_item}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ৳{sale.total_per_item}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ৳{sale.profit_per_item}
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
        Showing <span className="font-medium">{salesData.from}</span> to{' '}
        <span className="font-medium">{salesData.to}</span> of{' '}
        <span className="font-medium">{salesData.total}</span> results
      </div>

      <div className="flex items-center gap-2">
        {salesData.prev_page_url ? (
          <Link
            href={salesData.prev_page_url}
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
          Page {salesData.current_page} of {salesData.last_page}
        </span>

        {salesData.next_page_url ? (
          <Link
            href={salesData.next_page_url}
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
</div>

        </>
    );
}

SalesReport.layout = (page) => <MainLayout children={page} title="Sales Report" />;
