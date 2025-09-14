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
                        Page {values.current_page} of {values.last_page}
                    </span>

                    {values.next_page_url ? (
                        <Link
                            href={values.next_page_url}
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
        </>
    );
}