import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const Dashboard = ({ setActiveTab }) => {
  const { fetchWithAuth } = useAuth();
  const [stats, setStats] = useState({
    totalSales: 0,
    totalRevenue: 0,
    totalProducts: 0,
    totalCustomers: 0,
    totalSuppliers: 0,
    outOfStockProducts: 0
  });
  const [recentSales, setRecentSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      setError('');
      try {
        const [products, customers, suppliers, sales] = await Promise.all([
          fetchWithAuth('/products'),
          fetchWithAuth('/customers'),
          fetchWithAuth('/suppliers'),
          fetchWithAuth('/sales')
        ]);

        const outOfStock = products.filter(p => p.stock_quantity <= 0).length;
        const revenue = sales.reduce((sum, s) => sum + parseFloat(s.total_amount), 0);

        setStats({
          totalSales: sales.length,
          totalRevenue: revenue,
          totalProducts: products.length,
          totalCustomers: customers.length,
          totalSuppliers: suppliers.length,
          outOfStockProducts: outOfStock
        });

        setRecentSales(sales.slice(0, 5));
      } catch (err) {
        console.error('Error loading dashboard stats:', err);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-10 h-10 border-4 border-borderLight border-t-primary rounded-full animate-spin-custom"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 px-4 bg-slateSecondary border border-danger/20 text-red-300 rounded-2xl max-w-xl mx-auto">
        <p className="font-semibold text-sm">{error}</p>
        <button
          className="mt-4 px-4 py-2 bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-bold rounded-xl text-sm transition-all"
          onClick={() => window.location.reload()}
        >
          Retry Load
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Revenue Card */}
        <div className="bg-slateSecondary border border-borderLight border-l-4 border-l-primary rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Revenue</span>
            <span className="p-2 bg-primary/10 text-primary rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-50 my-3">
            {stats.totalRevenue.toLocaleString()} RWF
          </div>
          <div className="text-[11px] text-slate-500 font-medium">Cumulative sales revenue</div>
        </div>

        {/* Transactions Card */}
        <div className="bg-slateSecondary border border-borderLight border-l-4 border-l-success rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Transactions</span>
            <span className="p-2 bg-success/10 text-success rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-50 my-3">{stats.totalSales}</div>
          <div className="text-[11px] text-slate-500 font-medium">Successfully completed sales</div>
        </div>

        {/* Products Card */}
        <div className="bg-slateSecondary border border-borderLight border-l-4 border-l-warning rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Products</span>
            <span className="p-2 bg-warning/10 text-warning rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-50 my-3">{stats.totalProducts}</div>
          <div className="text-[11px] font-semibold">
            {stats.outOfStockProducts > 0 ? (
              <span className="text-danger">{stats.outOfStockProducts} item(s) out of stock</span>
            ) : (
              <span className="text-emerald-400">All items in stock</span>
            )}
          </div>
        </div>

        {/* Contacts Card */}
        <div className="bg-slateSecondary border border-borderLight border-l-4 border-l-sky-400 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Contacts</span>
            <span className="p-2 bg-sky-400/10 text-sky-400 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-50 my-3">
            {stats.totalCustomers + stats.totalSuppliers}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">
            {stats.totalCustomers} Customers &amp; {stats.totalSuppliers} Suppliers
          </div>
        </div>
      </div>

      {/* Split Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions List */}
        <div className="lg:col-span-2 bg-slateSecondary border border-borderLight rounded-2xl p-6 shadow-lg flex flex-col">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-borderLight">
            <h3 className="text-lg font-bold text-slate-50">Recent Sales Log</h3>
            <button
              onClick={() => setActiveTab('sales')}
              className="px-3 py-1.5 border border-borderLight hover:bg-slateTertiary text-slate-200 font-semibold rounded-lg text-xs transition-all flex items-center gap-1.5"
            >
              <span>POS Register</span>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {recentSales.length === 0 ? (
            <p className="text-slate-400 text-sm py-12 text-center my-auto">No sales recorded yet.</p>
          ) : (
            <div className="overflow-x-auto border border-borderLight rounded-xl">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slateTertiary">
                    <th className="px-5 py-4 border-b border-borderLight font-bold text-xs uppercase tracking-wider text-slate-400">Receipt No</th>
                    <th className="px-5 py-4 border-b border-borderLight font-bold text-xs uppercase tracking-wider text-slate-400">Customer</th>
                    <th className="px-5 py-4 border-b border-borderLight font-bold text-xs uppercase tracking-wider text-slate-400">Date/Time</th>
                    <th className="px-5 py-4 border-b border-borderLight font-bold text-xs uppercase tracking-wider text-slate-400">Cashier</th>
                    <th className="px-5 py-4 border-b border-borderLight font-bold text-xs uppercase tracking-wider text-slate-400 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-primary/5 transition-all">
                      <td className="px-5 py-4 border-b border-borderLight font-bold text-primary">{sale.receipt_number}</td>
                      <td className="px-5 py-4 border-b border-borderLight text-slate-200">
                        {sale.customer_name || <span className="text-slate-500 italic">Walk-in Client</span>}
                      </td>
                      <td className="px-5 py-4 border-b border-borderLight text-slate-400">
                        {new Date(sale.sale_date).toLocaleDateString()} {new Date(sale.sale_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-5 py-4 border-b border-borderLight">
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-indigo-500/10 text-primary border border-primary/20">
                          {sale.cashier_name}
                        </span>
                      </td>
                      <td className="px-5 py-4 border-b border-borderLight font-extrabold text-slate-100 text-right">
                        {parseFloat(sale.total_amount).toLocaleString()} RWF
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Actions Shortcuts */}
        <div className="bg-slateSecondary border border-borderLight rounded-2xl p-6 shadow-lg flex flex-col">
          <div className="mb-6 pb-4 border-b border-borderLight">
            <h3 className="text-lg font-bold text-slate-50">Quick Actions</h3>
          </div>

          <div className="flex flex-col gap-4">
            <button
              onClick={() => setActiveTab('sales')}
              className="flex items-center w-full p-4 bg-slatePrimary hover:bg-slateTertiary border border-borderLight hover:border-borderHover rounded-2xl cursor-pointer text-left transition-all duration-150 gap-4 group"
            >
              <div className="p-3 bg-primary/10 text-primary group-hover:scale-110 transition-transform rounded-xl">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-sm text-slate-100">New POS Sale</span>
                <span className="text-[11px] text-slate-400 mt-0.5">Checkout customer transaction</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className="flex items-center w-full p-4 bg-slatePrimary hover:bg-slateTertiary border border-borderLight hover:border-borderHover rounded-2xl cursor-pointer text-left transition-all duration-150 gap-4 group"
            >
              <div className="p-3 bg-warning/10 text-warning group-hover:scale-110 transition-transform rounded-xl">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-sm text-slate-100">Add New Product</span>
                <span className="text-[11px] text-slate-400 mt-0.5">Expand the product catalog</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('customers')}
              className="flex items-center w-full p-4 bg-slatePrimary hover:bg-slateTertiary border border-borderLight hover:border-borderHover rounded-2xl cursor-pointer text-left transition-all duration-150 gap-4 group"
            >
              <div className="p-3 bg-success/10 text-success group-hover:scale-110 transition-transform rounded-xl">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-sm text-slate-100">Register Customer</span>
                <span className="text-[11px] text-slate-400 mt-0.5">Add customer to the database</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
