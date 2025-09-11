export const UpdateButton = ({ processing, isDisabled }) => {
    return (
        <>
            <button
                type="submit"
                disabled={processing || isDisabled}
                className="mt-4 p-3 w-full text-white rounded-md bg-[#7A92FF] hover:bg-[#6B7BFF] disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
            >
                {processing ? (
                    <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Updating...
                    </span>
                ) : (
                    'Update'
                )}
            </button>
        </>
    );
};