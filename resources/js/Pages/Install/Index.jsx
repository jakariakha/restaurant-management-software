import { use, useEffect } from 'react';
import { useForm } from '@inertiajs/react';

const formItems = [
    { id: 0, label: 'App Name', name: 'app_name', type: 'text', placeholder: 'Enter application name' },
    { id: 1, label: 'Admin Name', name: 'admin_name', type: 'text', placeholder: 'Enter admin name' },
    { id: 2, label: 'Admin Email', name: 'admin_email', type: 'email', placeholder: 'Enter admin email' },
    { id: 3, label: 'Admin Mobile Number', name: 'admin_mobile', type: 'text', placeholder: 'Enter admin mobile number' },
    { id: 4, label: 'Admin Address', name: 'admin_address', type: 'text', placeholder: 'Enter admin address' },
    { id: 5, label: 'Admin Password', name: 'admin_password', type: 'password', placeholder: 'Enter admin password' },
    { id: 6, label: 'Database Host', name: 'db_host', type: 'text', placeholder: 'Enter database host' },
    { id: 7, label: 'Database Name', name: 'db_name', type: 'text', placeholder: 'Enter database name' },
    { id: 8, label: 'Database User', name: 'db_user', type: 'text', placeholder: 'Enter database user' },
    { id: 9, label: 'Database Password', name: 'db_pass', type: 'password', placeholder: 'Enter database password' },
];

export default function Index() {
    const { data, setData, post, processing, errors } = useForm({
        app_name: '',
        admin_name: '',
        admin_mobile: '',
        admin_address: '',
        admin_email: '',
        admin_password: '',
        db_host: '127.0.0.1',
        db_name: '',
        db_user: '',
        db_pass: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/install');
    };

    // Set the page title
    useEffect(() => {
        document.title = "Install Application";
    }, []);

    const isDisabled = data.admin_email.trim() === '' || data.admin_password.trim() === '' || data.db_host.trim() === '' || data.db_name.trim() === '' || data.db_user.trim() === '' || data.db_pass.trim() === '';

    return (
        <div className="min-h-screen p-8 flex items-center justify-center bg-gray-50">
            <div className="w-full max-w-xl bg-white p-8 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Install Application</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         {formItems.map((field) => (
                        <div key={field.id}>
                            <label htmlFor={field.name} className="block text-sm font-medium text-gray-700 mb-1">
                                {field.label}
                            </label>
                            <input
                                type={field.type}
                                name={field.name}
                                id={field.name}
                                placeholder={field.placeholder}
                                value={data[field.name]}
                                onChange={(e) => setData(field.name, e.target.value)}
                                className="w-full px-3 py-3 border border-gray-300 bg-gray-50 rounded-md"
                            />
                            {errors[field.name] && <p className="text-red-500 text-sm mt-1">{errors[field.name]}</p>}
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
