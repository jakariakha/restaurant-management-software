import React, { useState } from "react";

export const StaffModal = ({ isOpen, setIsOpen, onSelect, onConfirm, onCancel, title, staffs, isDisabled }) => {
    if (!isOpen) return null;

    const [selectedStaffId, setSelectedStaffId] = useState();

    const handleChange = (e) => {
        const selectedValue = e.target.value;

        if (!selectedValue) {
            onSelect(null);
            return;
        }

        const selectedStaff = staffs.find(staff => staff.id === parseInt(selectedValue));
        if (selectedStaff) {
            onSelect(selectedStaff);
            setSelectedStaffId(selectedValue);
        }
    }
    
    return (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-xl shadow-2xl w-96 max-w-md mx-4 relative">
                {/* Close button */}
                <button
                    onClick={onCancel || (() => setIsOpen(false))}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                
                {/* Title */}
                <h2 className="text-xl font-bold text-gray-900 text-center mb-2">{title}</h2>

                {/* Staff select */}
                <div className="relative">
                    <select
                        value={selectedStaffId || ""}
                        onChange={handleChange}
                        className="w-full px-4 pr-8 py-3 border border-gray-300 bg-gray-50 rounded-md"
                    >
                        <option value="">Select a staff</option>
                        {staffs?.map((staff) => (
                            <option
                            key={staff.id}
                            value={staff.id}
                            >
                            {staff.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Action buttons */}
                <div className="flex gap-3 mt-5">
                    <button
                        onClick={() => {setIsOpen(false), setSelectedStaffId(null)}}
                        className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => {
                            onConfirm();
                            setIsOpen(false);
                        }}
                        disabled={isDisabled}
                        className={`flex-1 px-4 py-3 bg-[#6B7DFF] hover:bg-[#8297ff] text-white rounded-lg font-medium transition-colors ${isDisabled ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                    >
                        Confirm Order
                    </button>
                </div>
            </div>
        </div>
    );
};