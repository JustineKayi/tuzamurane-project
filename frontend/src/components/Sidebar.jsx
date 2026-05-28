import React from 'react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
        </svg>
      ),
      roles: ['admin', 'manager', 'cashier']
    },
    {
      id: 'customers',
      label: 'Customers',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      roles: ['admin', 'manager', 'cashier']
    },
    {
      id: 'products',
      label: 'Products',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      roles: ['admin', 'manager', 'cashier']
    },
    {
      id: 'suppliers',
      label: 'Suppliers',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      roles: ['admin', 'manager', 'cashier']
    },
    {
      id: 'sales',
      label: 'POS Checkout',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      roles: ['admin', 'manager', 'cashier']
    },
    {
      id: 'reports',
      label: 'Reports & Logs',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      roles: ['admin', 'manager']
    }
  ];

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full bg-danger/10 text-danger border border-danger/25">Admin</span>;
      case 'manager':
        return <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full bg-warning/10 text-warning border border-warning/25">Manager</span>;
      case 'cashier':
      default:
        return <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full bg-success/10 text-success border border-success/25">Cashier</span>;
    }
  };

  return (
    <aside className="w-64 fixed inset-y-0 left-0 bg-slateSecondary border-r border-borderLight flex flex-col p-6 z-30 transition-transform duration-300 -translate-x-full lg:translate-x-0">
      {/* Brand Header */}
      <div className="flex flex-col items-center pb-6 border-b border-borderLight">
        <span className="text-xl font-extrabold bg-gradient-to-r from-primary to-indigo-300 bg-clip-text text-transparent tracking-widest text-center">TUZAMURANE</span>
        <span className="text-[10px] text-slate-500 font-bold tracking-[3px] mt-1">COOP SIMS</span>
      </div>

      {/* Profile summary card */}
      <div className="flex items-center p-4 my-6 rounded-xl bg-slatePrimary border border-borderLight">
        <div className="w-10 h-10 rounded-full bg-indigo-500/10 text-primary border border-primary flex items-center justify-center font-bold mr-3 shrink-0">
          {user?.username?.substring(0, 2).toUpperCase() || 'US'}
        </div>
        <div className="flex flex-col min-w-0">
          <div className="font-semibold text-sm text-slate-100 truncate">{user?.username || 'User'}</div>
          <div className="mt-1">{getRoleBadge(user?.role)}</div>
        </div>
      </div>

      {/* Nav menus */}
      <nav className="flex flex-col gap-1.5 flex-1 overflow-y-auto">
        {menuItems
          .filter((item) => item.roles.includes(user?.role))
          .map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center px-4 py-3 rounded-xl transition-all duration-150 gap-3.5 font-medium text-sm text-left border border-transparent ${
                  isActive
                    ? 'bg-primary text-white shadow-glow shadow-primary/25'
                    : 'text-slate-400 hover:bg-slateTertiary hover:text-slate-100'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
      </nav>

      {/* Bottom Signout */}
      <div className="pt-4 border-t border-borderLight">
        <button
          onClick={logout}
          className="flex items-center w-full px-4 py-3 rounded-xl text-danger hover:bg-danger/10 hover:border-danger/10 transition-all duration-150 gap-3.5 font-semibold text-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
