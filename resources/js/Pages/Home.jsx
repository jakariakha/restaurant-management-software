import { Link, router, useForm, usePage } from "@inertiajs/react";
import { forwardRef, useRef } from "react";
import { useState, useEffect } from "react";
import { BsCart2 } from "react-icons/bs";
import toast from "react-hot-toast";
import { useReactToPrint } from "react-to-print";

import MainLayout from "./Layouts/MainLayout";
import { StaffModal } from "./Components/StaffModal";
import { OrderSuccessModal } from "./Components/OrderSuccessModal";
import { OrderReceipt } from "./Orders/OrderReceipt";

export default function Home({ menus, newItems, items, staffs }) {
    const { flash } = usePage().props;
    const { data, setData, post, processing, reset } = useForm({
        customer_mobile: '',
        member_id: '',
        items: [],
        payment_method: '',
        staff_id: ''
    });

    const [cart, setCart] = useState(() => {
        const storedCart = localStorage.getItem('cart');
        return storedCart ? JSON.parse(storedCart) : [];
    });

    const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
    const [menuScrollRef, setMenuScrollRef] = useState(null);
    const [newItemsScrollRef, setNewItemsScrollRef] = useState(null);

    const [order, setOrder] = useState(null);

    const addToCart = (item) => {
        const existingItem = cart.find(cartItem => cartItem.id === item.id);
        if (existingItem) {
            setCart(cart.map(cartItem =>
                cartItem.id === item.id
                    ? { ...cartItem, quantity: cartItem.quantity + 1 }
                    : cartItem
            ));
        } else {
            const newItem = {
                id: item.id,
                name: item.name,
                selling_price: item.selling_price,
                quantity: 1,
            };

            setCart([...cart, newItem]);
        }
    };

    const removeFromCart = (id) => {
        setCart(cart.filter(item => item.id !== id));
    };

    const clearCart = () => {
        setCart([]);
        setData('items', []);
        localStorage.removeItem('cart');
    };

    const updateQuantity = (id, quantity) => {
        if (quantity <= 0) {
            removeFromCart(id);
        } else {
            setCart(cart.map(item =>
                item.id === id ? { ...item, quantity } : item
            ));
        }
    };

    const getTotalPrice = () => {
        return cart.reduce((total, item) => total + (item.selling_price * item.quantity), 0);
    };

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cart));

        // Update the form data with the current cart items
        setData('items', cart.map(item => ({
            id: item.id,
            quantity: item.quantity
        })));
    }, [cart]);

    const scrollMenus = (direction) => {
        if (menuScrollRef) {
            const scrollAmount = 200;
            menuScrollRef.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    const scrollNewItems = (direction) => {
        if (newItemsScrollRef) {
            const scrollAmount = 280;
            newItemsScrollRef.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    // Order success modal logic
    const [isOrderSuccessModalOpen, setIsOrderSuccessModalOpen] = useState(false);

    // Assign staff modal logic
    const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);

    const handleSubmit = () => {
        setIsStaffModalOpen(true);
    }

    const handleStaffSelect = (staff) => {
        if (!staff || !staff.id) return;
        setData('staff_id', staff.id);
    }

    // Print reeceipt logic
    const receiptRef = useRef();
    const handlePrint = useReactToPrint({
        contentRef: receiptRef,
        copyStyles: true,
    });


    const handleStaffConfirm = () => {
        setIsStaffModalOpen(false);
        post('/orders', {
            onSuccess: (page) => {
                if (flash.error) {
                    return;
                }
                const orderId = page.props.order_id;
                const currentCart = [...cart];
                const customerMobile = data.customer_mobile;
                const paymentMethod = data.payment_method;
                setOrder({
                    id: orderId,
                    customer_mobile: customerMobile,
                    order_items: currentCart,
                    total: getTotalPrice(currentCart),
                    payment_method: paymentMethod,
                });

                setCart([]);
                setData([]);
                localStorage.removeItem('cart');
                reset();
                setIsMobileCartOpen(false);
                setIsOrderSuccessModalOpen(true);
            },
            onError: (error) => {
                toast.error(error.error)
            }
        });
    };

    const isDisabled = !data.payment_method || cart.length === 0;

    // Add custom CSS to hide scrollbars
    useEffect(() => {
        const style = document.createElement('style');
        style.textContent = `
            .hide-scrollbar {
                -ms-overflow-style: none;  /* Internet Explorer 10+ */
                scrollbar-width: none;  /* Firefox */
            }
            .hide-scrollbar::-webkit-scrollbar {
                display: none;  /* Safari and Chrome */
            }
        `;
        document.head.appendChild(style);

        return () => {
            document.head.removeChild(style);
        };
    }, []);

    // Search functionality
    const [searchQuery, setSearchQuery] = useState('');

    // Handle search input change
    const handleSearchQuery = (value) => {
        setSearchQuery(value);
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (searchQuery && searchQuery.trim() !== '') {
                // When search has value, send it in query
                router.get('/home', { search: searchQuery }, {
                    preserveState: true,
                    replace: true,
                });
            } else {
                // When search is empty, clear the query from route
                router.get('/home', {}, {
                    preserveState: true,
                    replace: true,
                });
            }
        }, 500);

        return () => clearTimeout(timeout);
    }, [searchQuery]);

    const [filterQuery, setFilterQuery] = useState('');

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (filterQuery && filterQuery.trim() !== '') {
                // When filter has value, send it in query
                router.get('/home', { filter: filterQuery }, {
                    preserveState: true,
                    replace: true,
                });
            } else {
                // When filter is empty, clear the query from route
                router.get('/home', {}, {
                    preserveState: true,
                    replace: true,
                });
            }
        }, 500);

        return () => clearTimeout(timeout);
    }, [filterQuery]);
    
    return (
        <>

            <StaffModal isOpen={isStaffModalOpen} setIsOpen={setIsStaffModalOpen} selectedStaffId={data.staff_id} onSelect={handleStaffSelect} onConfirm={handleStaffConfirm} onCancel={() => setIsStaffModalOpen(false)} title="Assign Staff" staffs={staffs} order={data} isDisabled={!data.staff_id} />

            <OrderSuccessModal isOpen={isOrderSuccessModalOpen} setIsOpen={setIsOrderSuccessModalOpen} onClose={() => setIsOrderSuccessModalOpen(false)} onPrint={handlePrint} />

            <div className="hidden">
                <OrderReceipt ref={receiptRef} order={order} />
            </div>

            <div className="mb-2 flex justify-center">
                <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => handleSearchQuery(e.target.value)}
                    placeholder="Search..."
                    className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>
            <div className="min-h-screen bg-gray-50">
                {/* Mobile Cart Toggle Button - Fixed */}
                <button
                    onClick={() => setIsMobileCartOpen(!isMobileCartOpen)}
                    className={`lg:hidden ${isMobileCartOpen ? "hidden" : "block"} fixed bottom-6 right-6 z-50 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white w-14 h-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center`}
                >
                    <div className="relative">
                        <BsCart2 className="w-6 h-6" />
                        {cart.length > 0 && (
                            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                                {cart.length}
                            </span>
                        )}
                    </div>
                </button>

                {/* Mobile Cart Overlay */}
                {isMobileCartOpen && (
                    <div className="lg:hidden fixed inset-0 z-40 backdrop-blur-sm bg-opacity-50" onClick={() => setIsMobileCartOpen(false)}>
                        <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
                            <div className="flex flex-col h-full">
                                <div className="p-4 bg-gradient-to-r onClick={() => updateQuantity(item.id, item.quantity - 1) from-[#6B7DFF] to-[#8297ff] text-white flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-bold">Order Cart</h2>
                                        <p className="text-blue-100 text-sm">{cart.length} items selected</p>
                                    </div>
                                    <button
                                        onClick={() => setIsMobileCartOpen(false)}
                                        className="text-white hover:bg-[#6B7DFF] hover:bg-opacity-20 w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                                    >
                                        ✕
                                    </button>
                                </div>

                                <div className="flex-1 overflow-y-auto p-4">
                                    {cart.length === 0 ? (
                                        <div className="text-center mt-8">
                                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <BsCart2 className="w-8 h-8 text-gray-400" />
                                            </div>
                                            <p className="text-gray-500 font-medium">Your cart is empty</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            <div>
                                                <label htmlFor="customer-mobile" className="block text-sm font-medium text-gray-700 mb-1">Customer Mobile (optional)</label>
                                                <input
                                                    type="tel"
                                                    value={data.customer_mobile}
                                                    onChange={(e) => setData('customer_mobile', e.target.value)}
                                                    placeholder="Customer Mobile"
                                                    className="w-full px-4 py-3 border border-gray-300 bg-gray-50 rounded-md mb-4"
                                                />
                                            </div>
                                            <div>
                                                <label htmlFor="customer-mobile" className="block text-sm font-medium text-gray-700 mb-1">Member ID (optional)</label>
                                                <input
                                                    type="text"
                                                    value={data.member_id}
                                                    onChange={(e) => setData('member_id', e.target.value)}
                                                    placeholder="Member ID"
                                                    className="w-full px-4 py-3 border border-gray-300 bg-gray-50 rounded-md mb-4"
                                                />
                                            </div>

                                            <div className="flex items-center justify-end">
                                                <button onClick={clearCart} className="text-red-500 hover:text-red-700">Remove all</button>
                                            </div>

                                            {cart.map(item => (
                                                <div key={item.id} className="bg-gray-50 rounded-lg p-3">
                                                    <h3 className="font-semibold text-gray-900 text-sm mb-1">{item.name}</h3>
                                                    <p className="text-xs text-gray-600 mb-2">৳{item.selling_price} each</p>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center bg-white rounded border">
                                                            <button
                                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                                className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-l text-sm"
                                                            >
                                                                -
                                                            </button>
                                                            <span className="px-2 py-1 text-xs font-medium">{item.quantity}</span>
                                                            <button
                                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                                className="w-7 h-7 flex items-center justify-center text-white bg-[#6B7DFF] hover:bg-[#8297ff] rounded-r text-sm"
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="font-semibold text-sm">৳{item.selling_price * item.quantity}</p>
                                                            <button
                                                                onClick={() => removeFromCart(item.id)}
                                                                className="text-red-500 text-xs hover:text-red-700 font-medium"
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {cart.length > 0 && (
                                    <div className="p-4 border-t bg-gray-50">
                                        <div className="mb-4">
                                            <div className="flex justify-between items-center font-bold text-gray-900 mb-3">
                                                <span>Total:</span>
                                                <span className="text-lg bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] bg-clip-text text-transparent">৳{getTotalPrice()}</span>
                                            </div>
                                            <select
                                                value={data.payment_method}
                                                onChange={(e) => setData('payment_method', e.target.value)}
                                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md mb-3"
                                            >
                                                <option value="">Select Payment Method</option>
                                                <option value="cash">Cash</option>
                                                <option value="bkash">Bkash</option>
                                                <option value="nagad">Nagad</option>
                                                <option value="rocket">Rocket</option>
                                                <option value="other">Other</option>
                                            </select>
                                            <button
                                                onClick={handleSubmit}
                                                disabled={processing || isDisabled}
                                                className={`w-full ${processing || isDisabled ? 'bg-gray-300' : 'bg-gradient-to-r from-[#6B7DFF] to-[#8297ff]'} text-white py-3 rounded-lg font-semibold transition-all duration-200`}
                                            >
                                                Place Order
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Main Content */}
                <div className="flex flex-col lg:flex-row gap-6 p-4 lg:p-6 max-w-screen-2xl mx-auto">
                    {/* Left Side - Items */}
                    <div className="flex-1 lg:flex-grow overflow-hidden">
                        {/* Menus */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 lg:p-6 mb-6">
                            <div className="flex items-center justify-between mb-4">
                                <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Menus</h1>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => scrollMenus('left')}
                                        className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                                    >
                                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => scrollMenus('right')}
                                        className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                                    >
                                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                            <div
                                ref={setMenuScrollRef}
                                className="flex gap-2 lg:gap-3 overflow-x-auto hide-scrollbar pb-2"
                            >
                                {menus.map(menu => (
                                    <button
                                        key={menu.id}
                                        onClick={() => setFilterQuery(menu.name.toLowerCase())}
                                        className="flex-none px-4 lg:px-6 py-2 lg:py-3 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white rounded-full hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium whitespace-nowrap text-sm lg:text-base"
                                    >
                                        {menu.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* New items */}
                        <div className="mb-6">
                            <div className="flex items-center justify-between mb-4 lg:mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-1 h-6 lg:h-8 bg-gradient-to-b from-[#6B7DFF] to-[#8297ff] rounded-full"></div>
                                    <div>
                                        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">New Items</h1>
                                        <p className="text-gray-600 mt-1 text-sm lg:text-base">Fresh additions to our menu</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => scrollNewItems('left')}
                                        className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                                    >
                                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => scrollNewItems('right')}
                                        className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                                    >
                                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div
                            ref={setNewItemsScrollRef}
                            className="grid grid-cols-2 lg:flex gap-4 lg:gap-6 overflow-x-auto hide-scrollbar mb-6 lg:mb-8 pb-4"
                        >
                            {newItems.data.map(newItem => (
                                <div key={newItem.id} className="group bg-white rounded-lg sm:rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 w-full max-w-sm">
                                    <div className="relative overflow-hidden">
                                        {newItem.image ? (
                                            <img
                                                src={newItem.image}
                                                alt={newItem.name}
                                                className="w-full h-32 lg:h-40 object-cover group-hover:scale-110 transition-transform duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-32 lg:h-40 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                                <span className="text-gray-400 font-medium text-sm">No Image</span>
                                            </div>
                                        )}
                                        <div className="absolute top-2 lg:top-3 right-2 lg:right-3 bg-emerald-500 text-white px-2 lg:px-3 py-1 rounded-full text-xs font-bold">
                                            NEW
                                        </div>
                                    </div>
                                    <div className="p-3 lg:p-4">
                                        <h2 className="text-base lg:text-lg font-bold text-gray-900 mb-2 lg:mb-3 line-clamp-2">{newItem.name}</h2>
                                        <div className="flex items-center justify-between">
                                            <span className="text-lg lg:text-xl font-bold bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] bg-clip-text text-transparent">
                                                ৳{newItem.selling_price}
                                            </span>
                                            <button
                                                onClick={() => addToCart(newItem)}
                                                className="bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-3 lg:px-4 py-1.5 lg:py-2 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium text-xs lg:text-sm"
                                            >
                                                Add
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* All items */}
                        <div className="mb-6">
                            <div className="flex items-center gap-3 mb-4 lg:mb-6">
                                <div className="w-1 h-6 lg:h-8 bg-gradient-to-b from-[#6B7DFF] to-[#8297ff] rounded-full"></div>
                                <div>
                                    <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">All Items</h1>
                                    <p className="text-gray-600 mt-1 text-sm lg:text-base">Explore our complete menu</p>
                                </div>
                            </div>
                        </div>

                        {/* Updated All Items Grid - Fixed for Mobile */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3 lg:gap-6 pb-20 lg:pb-6">
                            {items.data.map(item => (
                                <div key={item.id} className="group bg-white rounded-lg sm:rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 w-full max-w-full">
                                    {item.image ? (
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="w-full h-32 lg:h-40 object-cover group-hover:scale-110 transition-transform duration-300"
                                        />
                                    ) : (
                                        <div className="w-full h-24 sm:h-32 lg:h-40 bg-gray-200 flex items-center justify-center">
                                            <span className="text-gray-400 text-xs">No Image</span>
                                        </div>
                                    )}
                                    <div className="p-1.5 sm:p-3">
                                        <h2 className="text-xs sm:text-sm lg:text-base font-semibold text-gray-900 mb-1 sm:mb-2 line-clamp-2 leading-tight">
                                            {item.name}
                                        </h2>
                                        <div className="flex items-center justify-between gap-1">
                                            <span className="text-xs sm:text-base lg:text-lg font-bold bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] bg-clip-text text-transparent truncate">
                                                ৳{item.selling_price}
                                            </span>
                                            <button
                                                onClick={() => addToCart(item)}
                                                className="bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white px-3 lg:px-4 py-1.5 lg:py-2 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium text-xs lg:text-sm"
                                            >
                                                Add
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        <div className="px-4 py-3 flex justify-center items-center">
                            {items.links.prev ? (
                                <Link
                                    href={items.links.prev}
                                    className="mr-2 px-4 py-2 rounded-md text-white bg-[#6B7DFF] hover:bg-[#8297ff] transition-colors"
                                >
                                    Previous
                                </Link>
                            ) : (<span className="bg-gray-100 mr-2 px-4 py-2 shadow-md rounded-md text-gray-400">Previous</span>)}

                            <span className="mx-2 py-2 text-sm text-gray-600">
                                Page {items.meta.current_page} of {items.meta.last_page}
                            </span>

                            {items.links.next ? (
                                <Link
                                    href={items.links.next}
                                    className="px-4 py-2 rounded-md text-white bg-[#6B7DFF] hover:bg-[#8297ff] transition-colors"
                                >
                                    Next
                                </Link>
                            ) : (<span className="bg-gray-100 px-4 py-2 shadow-md rounded-md text-gray-400">Next</span>)}
                        </div>
                    </div>

                    {/* Right Side - Order Cart (Desktop Only) */}
                    <div className="hidden lg:block w-96 sticky top-6 self-start">
                        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 flex flex-col max-h-[calc(100vh-3rem)]">
                            <div className="p-6 bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] text-white rounded-t-2xl">
                                <h2 className="text-2xl font-bold">Order Cart</h2>
                                <p className="text-blue-100 mt-1">{cart.length} items selected</p>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6">
                                {cart.length === 0 ? (
                                    <div className="text-center mt-8">
                                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 6M7 13l-1.5-6M16 21a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM9 21a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                                            </svg>
                                        </div>
                                        <p className="text-gray-500 font-medium">Your cart is empty</p>
                                        <p className="text-gray-400 text-sm mt-1">Add items to get started</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div>
                                            <label htmlFor="customer-mobile" className="block text-sm font-medium text-gray-700 mb-1">Customer Mobile (optional)</label>
                                            <input
                                                type="tel"
                                                value={data.customer_mobile}
                                                onChange={(e) => setData('customer_mobile', e.target.value)}
                                                placeholder="Customer Mobile"
                                                className="w-full px-4 py-3 border border-gray-300 bg-gray-50 rounded-md mb-4"
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="customer-mobile" className="block text-sm font-medium text-gray-700 mb-1">Member ID (optional)</label>
                                            <input
                                                type="text"
                                                value={data.member_id}
                                                onChange={(e) => setData('member_id', e.target.value)}
                                                placeholder="Member ID"
                                                className="w-full px-4 py-3 border border-gray-300 bg-gray-50 rounded-md mb-4"
                                            />
                                        </div>
                                        <div className="flex items-center justify-end">
                                            <button onClick={clearCart} className="text-red-500 hover:text-red-700">Remove all</button>
                                        </div>
                                        {cart.map(item => (
                                            <div key={item.id} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                                <h3 className="font-bold text-gray-900 mb-1">{item.name}</h3>
                                                <p className="text-sm text-gray-600 mb-3">৳{item.selling_price} each</p>
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center bg-white rounded-lg border border-gray-200">
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                            className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-l-lg transition-colors"
                                                        >
                                                            -
                                                        </button>
                                                        <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                            className="w-8 h-8 flex items-center justify-center text-white bg-[#6B7DFF] hover:bg-[#8297ff] rounded-r-lg transition-colors"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-bold text-gray-900">৳{item.selling_price * item.quantity}</p>
                                                        <button
                                                            onClick={() => removeFromCart(item.id)}
                                                            className="text-red-500 text-xs hover:text-red-700 transition-colors font-medium"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {cart.length > 0 && (
                                <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
                                    <div className="mb-6">
                                        <div className="flex justify-between items-center text-xl font-bold text-gray-900">
                                            <span>Total:</span>
                                            <span className="text-2xl bg-gradient-to-r from-[#6B7DFF] to-[#8297ff] bg-clip-text text-transparent">৳{getTotalPrice()}</span>
                                        </div>
                                    </div>
                                    <div className="mb-4">
                                        <p className="mb-2 text-sm font-bold text-gray-700">Payment method</p>
                                        <div>
                                            <select
                                                value={data.payment_method}
                                                onChange={(e) => setData('payment_method', e.target.value)}
                                                className="w-full px-4 py-3 border border-gray-300 bg-gray-50 rounded-md"
                                            >
                                                <option value="">Select Payment Method</option>
                                                <option value="cash">Cash</option>
                                                <option value="bkash">Bkash</option>
                                                <option value="nagad">Nagad</option>
                                                <option value="rocket">Rocket</option>
                                                <option value="other">Other</option>
                                            </select>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleSubmit}
                                        disabled={processing || isDisabled}
                                        className={`w-full ${processing || isDisabled ? 'bg-gray-300' : 'bg-gradient-to-r from-[#6B7DFF] to-[#8297ff]'} text-white py-4 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 font-bold text-lg`}
                                    >
                                        Place Order
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

Home.layout = (page) => <MainLayout children={page} title="Home" />;