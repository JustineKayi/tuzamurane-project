import React from 'react';

const Navbar = ({ activeTab }) => {
  const getTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'System Overview & Analytics';
      case 'customers':
        return 'Customer Database Management';
      case 'products':
        return 'Product Stock & Pricing';
      case 'suppliers':
        return 'Supplier Registry';
      case 'sales':
        return 'Point of Sale (POS) Checkout';
      case 'reports':
        return 'Reports & Transaction Audit';
      default:
        return 'Sales Information Management System';
    }
  };

  const getLocalDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 pb-5 border-b border-borderLight gap-4">
      <div>
        <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-50 tracking-tight leading-none">
          {getTitle()}
        </h1>
        <p className="text-xs lg:text-sm text-slate-400 mt-1.5 font-medium">
          Tuzamurane Cooperative SIMS Dashboard
        </p>
      </div>

      <div className="flex items-center gap-3 w-full md:w-auto">
        <div className="flex items-center px-4 py-2 bg-slateSecondary border border-borderLight rounded-xl text-xs lg:text-sm text-slate-200">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4 mr-2 text-slate-400">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{getLocalDate()}</span>
        </div>

        <div className="flex items-center px-4 py-2 bg-success/10 border border-success/20 rounded-xl text-xs lg:text-sm text-emerald-400 font-semibold select-none">
          <span className="w-2 h-2 rounded-full bg-success mr-2 shadow-[0_0_8px_#10b981] animate-pulse"></span>
          <span>API Connected</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
