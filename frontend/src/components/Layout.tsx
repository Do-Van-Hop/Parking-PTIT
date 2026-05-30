/* eslint-disable react-hooks/static-components */
import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Map, ParkingCircle, LogOut, Car, Menu, X } from 'lucide-react';

const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isAdmin = user?.role === 'admin';

  const navItems = [
    ...(isAdmin ? [{ name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }] : []),
    { name: 'Sơ đồ Slot', path: '/slot-map', icon: Map },
    { name: 'Check-in', path: '/checkin', icon: ParkingCircle },
    { name: 'Check-out', path: '/checkout', icon: LogOut },
    { name: 'Danh sách xe', path: '/vehicles', icon: Car },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const NavContent = () => (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setSidebarOpen(false)}
            className={`
              group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
              transition-all duration-200
              ${isActive
                ? 'bg-ptit-red text-white shadow-sm shadow-red-200'
                : 'text-gray-500 hover:bg-red-50 hover:text-ptit-red'
              }
            `}
          >
            <span className={`
              flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200
              ${isActive
                ? 'bg-white/20 text-white'
                : 'bg-gray-100 text-gray-400 group-hover:bg-red-100 group-hover:text-ptit-red'
              }
            `}>
              <item.icon size={16} />
            </span>
            <span>{item.name}</span>
            {isActive && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/70" />
            )}
          </Link>
        );
      })}

      <div className="pt-2 mt-2 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="
            group flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium
            text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200
          "
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 text-gray-400 group-hover:bg-red-100 group-hover:text-red-500 transition-all duration-200">
            <LogOut size={16} />
          </span>
          <span>Đăng xuất</span>
        </button>
      </div>
    </nav>
  );

  const roleBadge = user?.role === 'admin' ? 'Quản trị viên' : 'Bảo vệ';
  const roleColor = user?.role === 'admin'
    ? 'bg-red-50 text-ptit-red'
    : 'bg-gray-100 text-gray-500';

  return (
    <div className="min-h-screen bg-gray-50/80 flex">

      {/* Mobile toggle button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 bg-white rounded-xl shadow-md border border-gray-100 text-gray-600 hover:text-ptit-red transition-colors duration-150"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle menu"
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <aside className={`
        fixed lg:relative z-40 flex flex-col
        w-64 h-full min-h-screen
        bg-white border-r border-gray-100
        transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>

        {/* Logo / Brand */}
        <div className="px-5 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 bg-ptit-red rounded-xl flex items-center justify-center shadow-sm shadow-red-200 flex-shrink-0">
              <span className="text-white font-bold text-lg leading-none">🅿</span>
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-white" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-semibold tracking-wide text-gray-800 text-sm leading-tight">PTIT Parking</h1>
              <p className="text-[11px] text-gray-400 font-semibold font-medium tracking-wide uppercase mt-0.5">Smart Management</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <NavContent />

        {/* User info */}
        <div className="px-4 py-4 border-t border-gray-100 mt-auto">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-gray-50 transition-colors duration-150">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-ptit-red to-red-700 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-semibold text-sm">
                {user?.username?.charAt(0)?.toUpperCase() ?? 'U'}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-800 truncate">{user?.username}</p>
              <span className={`inline-block text-[11px] font-medium px-1.5 py-0.5 rounded-md mt-0.5 ${roleColor}`}>
                {roleBadge}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="min-h-screen p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;