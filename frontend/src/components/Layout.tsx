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
    <nav className="flex-1 mt-6">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`sidebar-item ${isActive ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <item.icon size={20} />
            <span>{item.name}</span>
          </Link>
        );
      })}
      <button
        onClick={handleLogout}
        className="sidebar-item w-full text-left mt-4 text-red-500 hover:bg-red-50"
      >
        <LogOut size={20} />
        <span>Đăng xuất</span>
      </button>
    </nav>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <aside className={`
        fixed lg:relative z-40 w-64 bg-white border-r border-gray-200 flex flex-col
        transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        lg:flex h-full min-h-screen
      `}>
        <div className="p-5 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-ptit-red rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">🅿</span>
            </div>
            <div>
              <h1 className="font-bold text-gray-800">PTIT Parking</h1>
              <p className="text-xs text-gray-500">Smart Management</p>
            </div>
          </div>
        </div>
        <NavContent />
        <div className="p-4 border-t border-gray-200 mt-auto">
          <div className="text-sm text-gray-600">
            <p className="font-medium">{user?.username}</p>
            <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;