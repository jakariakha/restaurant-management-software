import { Link } from "@inertiajs/react";

export const Pagination = ({ values }) => {
    return (
        <>
            <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="text-sm text-gray-700">
                    Showing <span className="font-medium">{values.from}</span> to <span className="font-medium">{values.to}</span> of{' '}
                    <span className="font-medium">{values.total}</span> results
                </div>

                <div className="flex items-center gap-2">
                    {values.prev_page_url ? (
                        <Link
                            href={values.prev_page_url}
                            className="mr-2 px-4 py-2 rounded-md text-white bg-[#6B7DFF] hover:bg-[#8297ff] transition-colors"
                        >
                            Previous
                        </Link>
                    ) : (
                        <span className="px-4 py-2 text-sm font-medium text-gray-400 bg-gray-100 border border-gray-200 rounded-lg cursor-not-allowed">
                            Previous
                        </span>
                    )}

                    <span className="px-3 py-2 text-sm text-gray-700">
                        Page {values.current_page} of {values.last_page}
                    </span>

                    {values.next_page_url ? (
                        <Link
                            href={values.next_page_url}
                            className="px-4 py-2 rounded-md text-white bg-[#6B7DFF] hover:bg-[#8297ff] transition-colors"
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
        </>
    );
}