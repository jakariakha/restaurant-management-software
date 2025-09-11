import React, { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { RxDashboard } from 'react-icons/rx';
import { LuArchive, LuReceiptText, LuUsersRound, LuCrown, LuSettings, LuLogOut } from 'react-icons/lu';
import { MdMenuBook, MdOutlineCategory, MdTrendingDown, MdOutlineHistory } from "react-icons/md";
import { GoHome, GoPackage } from "react-icons/go";
import { RxCross2 } from 'react-icons/rx';
import { HiMenuAlt3, HiOutlineDocumentReport } from "react-icons/hi";
import { IoChevronDown, IoChevronUp } from "react-icons/io5";


const menuItems = [
  { name: "Dashboard",
    icon: <RxDashboard />,
    href: "/dashboard",
    role: ["super_admin"],
    permissions: []
  },
  {
    name: "Home",
    icon: <GoHome />,
    href: "/home",
    role: ["super_admin", "admin", "staff"],
    permissions: ["create_order"]
  },
  {
    name: "Menus",
    icon: <MdMenuBook />,
    href: "/menus",
    role: ["super_admin"],
    permissions: []
  },
  {
    name: "Categories",
    icon: <MdOutlineCategory />,
    href: "/categories",
    role: ["super_admin"],
    permissions: []
  },
  {
    name: "Items",
    icon: <GoPackage />,
    href: "/items",
    role: ["super_admin", "admin", "staff"],
    permissions: ["view_item", "create_item", "edit_item", "delete_item"]
  },
  {
    name: "Stocks",
    icon: <LuArchive />,
    href: "/stocks",
    role: ["super_admin"],
    permissions: []
  },
  {
    name: "Orders",
    icon: <LuReceiptText />,
    href: "/orders",
    role: ["super_admin", "admin", "staff"],
    permissions: ["view_order", "create_order", "edit_order", "delete_order"]
  },
  {
    name: "Expenses",
    icon: <MdTrendingDown />,
    href: "/expenses",
    role: ["super_admin"],
    permissions: []
  },
  { name: "Histories",
    icon: <MdOutlineHistory />,
    href: "/histories",
    role: ["super_admin"],
    permissions: []
  },
  {
    name: "Reports",
    icon: <HiOutlineDocumentReport />,
    href: "/reports",
    children: [
      { name: "Sales Report", href: "/reports/sales" },
      { name: "Expense Report", href: "/reports/expenses" },
    ],
    role: ["super_admin"],
    permissions: []
  },
  {
    name: "Users",
    icon: <LuUsersRound />,
    href: "/users",
    role: ["super_admin", "admin", "staff"],
    permissions: ["view_staff", "create_staff", "edit_staff", "delete_staff"]
  },
  { name: "Members",
    icon: <LuCrown />,
    href: "/members",
    role: ["super_admin"],
    permissions: []
  },
  { name: "Settings",
    icon: <LuSettings />,
    href: "/settings",
    role: ["super_admin"],
    permissions: []
  },
];

export const SidebarMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [openSubmenus, setOpenSubmenus] = useState({});
  const { url } = usePage(); // Get current URL from Inertia
  const { auth } = usePage().props;

  console.log('Current URL:', auth.user.permissions);

  // Check if current URL matches the link
  const isActiveLink = (href) => {
    return url === href || url.startsWith(href + '/');
  };

  // Check if any child of a parent menu is active
  const hasActiveChild = (children) => {
    if (!children) return false;
    return children.some(child => isActiveLink(child.href));
  };

  // Toggle submenu open/closed
  const toggleSubmenu = (index) => {
    setOpenSubmenus(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const handleLogout = () => {
    router.post('/logout', {
      replace: true,
      onSuccess: () => {
        router.visit('/login', { replace: true });
      }
    });
  };

  return (
    <>
      {!isOpen && (
        <button
          className="lg:hidden fixed top-4 left-4 z-11 text-gray-700 focus:outline-none hover:bg-gray-100 rounded-lg p-2"
          onClick={() => setIsOpen(true)}
        >
          <HiMenuAlt3 className="h-6 w-6" />
        </button>
      )}

      <aside
        className={`h-screen fixed z-40 inset-y-0 left-0 w-64 bg-white shadow-lg transform 
        ${isOpen ? "translate-x-0" : "-translate-x-full"} 
        transition-transform duration-300 ease-in-out 
        lg:translate-x-0 p-4 space-y-2 overflow-y-auto`}
      >
        <h2 className="text-2xl text-gray-900 font-bold mb-6">House Full Bofia</h2>
        <button
          className="lg:hidden absolute top-4 right-4 text-gray-700 focus:outline-none hover:bg-gray-100 rounded-full p-1"
          onClick={() => setIsOpen(false)}
        >
          <RxCross2 className="h-6 w-6" />
        </button>

        {menuItems.map((item, index) => {
          // Check if user has permission to see this menu item
          const hasPermission = item.role.includes(auth.user.role) && 
            (item.permissions.some(permission => auth.user.permissions.includes(permission)) || 
             item.permissions.length === 0);
          
          if (!hasPermission) return null;
          
          const isActive = isActiveLink(item.href);
          const hasActive = hasActiveChild(item.children);
          const isSubmenuOpen = openSubmenus[index] || hasActive;

          return (
            <div key={index} className="mb-1">
              {item.children ? (
                // Menu item with submenu
                <div>
                  <button
                    onClick={() => toggleSubmenu(index)}
                    className={`w-full flex items-center justify-between px-4 py-2 rounded-lg transition-colors ${
                      isActive || hasActive
                        ? "bg-[#6B7DFF] text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`text-xl ${isActive || hasActive ? "text-white" : "text-gray-500"}`}>
                        {item.icon}
                      </span>
                      <span>{item.name}</span>
                    </div>
                    <span className="text-lg">
                      {isSubmenuOpen ? <IoChevronUp /> : <IoChevronDown />}
                    </span>
                  </button>
                  
                  {/* Submenu items */}
                  {isSubmenuOpen && (
                    <div className="ml-7 mt-1 space-y-1 border-l-2 border-gray-200 pl-4">
                      {item.children.map((child, childIndex) => (
                        <Link
                          key={childIndex}
                          href={child.href}
                          onClick={() => setIsOpen(false)}
                          className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                            isActiveLink(child.href)
                              ? "bg-blue-50 text-[#6B7DFF] font-medium"
                              : "text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                // Regular menu item without submenu
                <Link
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? "bg-[#6B7DFF] text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <span className={`text-xl ${isActive ? "text-white" : "text-gray-500"}`}>
                    {item.icon}
                  </span>
                  {item.name}
                </Link>
              )}
            </div>
          );
        })}
        
        <div className="mt-auto pt-4 border-t border-gray-200">
          <button 
            onClick={handleLogout} 
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-800 hover:bg-gray-100 w-full"
          >
            <LuLogOut className="text-xl text-gray-500" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

