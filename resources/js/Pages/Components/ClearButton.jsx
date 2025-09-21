export const ClearButton = ({ handleClear }) => {
    return (
        <div className="flex items-center justify-between p-2">
            <button
                type="button"
                className="px-3 py-1 bg-red-100 text-red-600 hover:bg-red-200 rounded-md text-sm transition-colors duration-200"
                onClick={handleClear}
            >
                Clear
            </button>
        </div>
    );
}