import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './views/Login';
import Dashboard from './views/Dashboard';
import CustomerManagement from './views/CustomerManagement';
import ProductManagement from './views/ProductManagement';
import SupplierManagement from './views/SupplierManagement';
import SalesManagement from './views/SalesManagement';
import Reports from './views/Reports';

const AppContent = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-slatePrimary">
        <div className="w-10 h-10 border-4 border-borderLight border-t-primary rounded-full animate-spin-custom"></div>
        <p className="mt-4 text-slate-400 font-medium text-sm tracking-wider">
          TUZAMURANE COOPERATIVE
        </p>
      </div>
    );
  }

  // Gatekeeper: Redirect to login if user is not authenticated
  if (!user) {
    return <Login />;
  }

  // Role check: cashier role cannot view reports tab
  const getActiveView = () => {
    if (activeTab === 'reports' && user.role === 'cashier') {
      setActiveTab('dashboard');
      return <Dashboard setActiveTab={setActiveTab} />;
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'customers':
        return <CustomerManagement />;
      case 'products':
        return <ProductManagement />;
      case 'suppliers':
        return <SupplierManagement />;
      case 'sales':
        return <SalesManagement />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slatePrimary text-slate-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-4 lg:p-8 lg:pl-72 min-w-0 transition-all duration-300">
        <Navbar activeTab={activeTab} />
        <div className="animate-fadeIn">
          {getActiveView()}
        </div>
      </main>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
