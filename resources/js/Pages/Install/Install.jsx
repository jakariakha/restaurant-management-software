import { useEffect } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { router } from '@inertiajs/react';
import toast from 'react-hot-toast';

const formItems = [
    { label: 'Super Admin Name', name: 'name', placeholder: 'Enter super admin name' },
    { label: 'Super Admin Email', name: 'email', type: 'email', placeholder: 'Enter super admin email' },
    { label: 'Super Admin Mobile Number', name: 'mobile', placeholder: 'Enter super admin mobile number' },
    { label: 'Super Admin Address', name: 'address', placeholder: 'Enter super admin address' },
    { label: 'Password', name: 'password', type: 'password', placeholder: 'Enter password (8-16 characters)' },
    { label: 'Confirm Password', name: 'password_confirmation', type: 'password', placeholder: 'Confirm password' },
]

export default function Install() {
    const { data, setData, post, processing } = useForm({
        name: '',
        email: '',
        mobile: '',
        address: '',
        password: '',
        password_confirmation: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/install');
    };

    const { flash } = usePage().props;
    console.log(flash)
    // Set the page title
    useEffect(() => {
        document.title = "Install Application";

        if (flash.success) {
            toast.success(flash.success);
            router.reload({ only: ['flash'] }); // Reload the page to reflect changes
        }

        if (flash.error) {
            toast.error(flash.error);
            router.reload({ only: ['flash'] }); // Reload the page to reflect changes
        }
    }, [flash]);

    const isDisabled = data.name.trim() === '' || data.email.trim() === '' || data.mobile.trim() === '' || data.address.trim() === '' || data.password.length < 8 || data.password.length > 16 || data.password !== data.password_confirmation;

    return (
        <div className="min-h-screen p-8 flex items-center justify-center bg-gray-50">
            <div className="w-full max-w-2xl bg-white p-8 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Install Application</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {formItems.map((field, index) => (
                            <div key={index}>
                                <label htmlFor={field.name} className="block text-sm font-medium text-gray-700 mb-1">
                                    {field.label}
                                </label>
                                <input
                                    type={field.type}
                                    name={field.name}
                                    placeholder={field.placeholder}
                                    value={data[field.name]}
                                    onChange={(e) => setData(field.name, e.target.value)}
                                    className="w-full px-3 py-3 border border-gray-300 bg-gray-50 rounded-md"
                                />
                            </div>
                        ))}
                    </div>

                    {/* Submit Button */}
                    <div>
                        <button
                            type="submit"
                            disabled={isDisabled || processing}
                            className="w-full bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-6 py-3 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium disabled:opacity-50"
                        >
                            {processing ? 'Installing...' : 'Install'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
