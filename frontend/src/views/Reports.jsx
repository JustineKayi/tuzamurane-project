import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const Reports = () => {
  const { fetchWithAuth } = useAuth();
  const [activeReportTab, setActiveReportTab] = useState('sales'); // 'sales', 'customers', 'products', 'suppliers'
  
  // Data states
  const [salesReport, setSalesReport] = useState({ overview: {}, dailySales: [], topProducts: [] });
  const [customersReport, setCustomersReport] = useState([]);
  const [productsReport, setProductsReport] = useState([]);
  const [suppliersReport, setSuppliersReport] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = async () => {
    setLoading(true);
    setError('');
    try {
      const [salesData, customersData, productsData, suppliersData] = await Promise.all([
        fetchWithAuth('/reports/summary'),
        fetchWithAuth('/reports/customers'),
        fetchWithAuth('/reports/products'),
        fetchWithAuth('/reports/suppliers')
      ]);

      setSalesReport(salesData);
      setCustomersReport(customersData);
      setProductsReport(productsData);
      setSuppliersReport(suppliersData);
    } catch (err) {
      console.error(err);
      setError('Failed to compile reports data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handlePrint = () => {
    const reportArea = document.getElementById('report-table-print-area').innerHTML;
    const printWindow = window.open('', '_blank', 'width=900,height=600');
    
    let title = 'Tuzamurane Cooperative Report';
    if (activeReportTab === 'sales') title = 'Sales Performance Summary';
    if (activeReportTab === 'customers') title = 'Customer Spend Analysis';
    if (activeReportTab === 'products') title = 'Product Sales Report';
    if (activeReportTab === 'suppliers') title = 'Supplier Engagement Audit';

    printWindow.document.write(`
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: sans-serif; padding: 30px; color: #000000; background-color: #ffffff; }
            .header { text-align: center; margin-bottom: 25px; }
            .title { font-size: 1.6rem; font-weight: bold; }
            .subtitle { font-size: 0.9rem; color: #555; margin-top: 5px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #f3f4f6; border: 1px solid #d1d5db; padding: 10px; text-align: left; font-weight: bold; }
            td { border: 1px solid #d1d5db; padding: 10px; }
            .total-row { font-weight: bold; background-color: #f9fafb; }
            .text-right { text-align: right; }
            .badge { display: inline-block; padding: 3px 8px; border: 1px solid #ccc; border-radius: 99px; font-size: 0.75rem; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">TUZAMURANE COOPERATIVE</div>
            <div class="subtitle">${title} — Generated on ${new Date().toLocaleString()}</div>
          </div>
          ${reportArea}
        </body>
      </html>
    `);
    
    printWindow.document.close();
    // Delay slightly to ensure fonts/layout loads before printing
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  if (loading) {
    return <div className="loading-spinner"></div>;
  }

  if (error) {
    return <div className="card text-center" style={styles.errorBox}>{error}</div>;
  }

  return (
    <div style={styles.container}>
      {/* Tab Selectors */}
      <div style={styles.tabsRow}>
        <div style={styles.tabButtons}>
          <button
            className={`btn ${activeReportTab === 'sales' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveReportTab('sales')}
          >
            Sales Report
          </button>
          <button
            className={`btn ${activeReportTab === 'customers' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveReportTab('customers')}
          >
            Customers Spend
          </button>
          <button
            className={`btn ${activeReportTab === 'products' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveReportTab('products')}
          >
            Products Performance
          </button>
          <button
            className={`btn ${activeReportTab === 'suppliers' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveReportTab('suppliers')}
          >
            Suppliers Supply
          </button>
        </div>

        <button className="btn btn-secondary" onClick={handlePrint} style={styles.printBtn}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="18" height="18">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          Export &amp; Print Report
        </button>
      </div>

      {/* Render Area */}
      <div className="card" id="report-table-print-area">
        {activeReportTab === 'sales' && (
          <div>
            {/* Sales Overview Row */}
            <div style={styles.overviewGrid}>
              <div style={styles.miniCard}>
                <div style={styles.miniTitle}>Total Transactions</div>
                <div style={styles.miniValue}>{salesReport.overview.total_transactions}</div>
              </div>
              <div style={styles.miniCard}>
                <div style={styles.miniTitle}>Total Sales Revenue</div>
                <div style={styles.miniValue}>
                  {parseFloat(salesReport.overview.total_revenue).toLocaleString()} RWF
                </div>
              </div>
              <div style={styles.miniCard}>
                <div style={styles.miniTitle}>Average Basket Size</div>
                <div style={styles.miniValue}>
                  {parseFloat(salesReport.overview.average_order_value).toLocaleString(undefined, { maximumFractionDigits: 0 })} RWF
                </div>
              </div>
            </div>

            <div style={styles.splitGrid}>
              {/* Daily Sales Chart Table */}
              <div style={{ flex: 1 }}>
                <h4 style={{ marginBottom: '1rem' }}>Daily Revenue History (Last 30 Days)</h4>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Orders Count</th>
                        <th>Daily Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {salesReport.dailySales.length === 0 ? (
                        <tr>
                          <td colSpan="3" style={{ textAlign: 'center' }}>No daily transactions.</td>
                        </tr>
                      ) : (
                        salesReport.dailySales.map(day => (
                          <tr key={day.sale_date}>
                            <td>{day.sale_date}</td>
                            <td>{day.transactions_count}</td>
                            <td style={{ fontWeight: '700' }}>{parseFloat(day.daily_revenue).toLocaleString()} RWF</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Best Selling Products */}
              <div style={{ flex: 1 }}>
                <h4 style={{ marginBottom: '1rem' }}>Best Selling Products (Top 5)</h4>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Item Name</th>
                        <th>Units Sold</th>
                        <th>Revenue Contribution</th>
                      </tr>
                    </thead>
                    <tbody>
                      {salesReport.topProducts.length === 0 ? (
                        <tr>
                          <td colSpan="3" style={{ textAlign: 'center' }}>No products sold.</td>
                        </tr>
                      ) : (
                        salesReport.topProducts.map(p => (
                          <tr key={p.name}>
                            <td style={{ fontWeight: '600' }}>{p.name}</td>
                            <td>{p.quantity_sold} units</td>
                            <td style={{ fontWeight: '700' }}>{parseFloat(p.total_revenue).toLocaleString()} RWF</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeReportTab === 'customers' && (
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Customer Database Spend Analysis</h4>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Email Contact</th>
                    <th>Phone</th>
                    <th>Total Purchases</th>
                    <th>Cumulative Spent</th>
                  </tr>
                </thead>
                <tbody>
                  {customersReport.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center' }}>No customer data available.</td>
                    </tr>
                  ) : (
                    customersReport.map(c => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: '600' }}>{c.name}</td>
                        <td>{c.email || <span style={{ color: 'var(--text-muted)' }}>N/A</span>}</td>
                        <td>{c.phone || <span style={{ color: 'var(--text-muted)' }}>N/A</span>}</td>
                        <td>{c.total_orders} order(s)</td>
                        <td style={{ fontWeight: '700' }}>{parseFloat(c.total_spent).toLocaleString()} RWF</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeReportTab === 'products' && (
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Product Sales Performance Metrics</h4>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>Supplier Partner</th>
                    <th>Current Price</th>
                    <th>In-Stock Quantity</th>
                    <th>Total Units Sold</th>
                    <th>Total Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {productsReport.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center' }}>No products registered.</td>
                    </tr>
                  ) : (
                    productsReport.map(p => (
                      <tr key={p.id}>
                        <td style={{ fontWeight: '600' }}>{p.name}</td>
                        <td>
                          {p.supplier_name ? (
                            <span className="badge badge-primary">{p.supplier_name}</span>
                          ) : (
                            <span style={{ color: 'var(--text-muted)' }}>N/A</span>
                          )}
                        </td>
                        <td>{parseFloat(p.price).toLocaleString()} RWF</td>
                        <td>
                          {p.stock_quantity <= 0 ? (
                            <span className="badge badge-danger">Out of stock</span>
                          ) : p.stock_quantity <= 10 ? (
                            <span className="badge badge-warning">Low ({p.stock_quantity})</span>
                          ) : (
                            <span>{p.stock_quantity}</span>
                          )}
                        </td>
                        <td>{p.units_sold} units</td>
                        <td style={{ fontWeight: '700' }}>{parseFloat(p.total_revenue).toLocaleString()} RWF</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeReportTab === 'suppliers' && (
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Supplier Audit &amp; Catalog Distribution</h4>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Company Name</th>
                    <th>Contact Person</th>
                    <th>Email Contact</th>
                    <th>Phone</th>
                    <th>Supplied Items Count</th>
                    <th>Total Stock Provided</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliersReport.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center' }}>No active suppliers.</td>
                    </tr>
                  ) : (
                    suppliersReport.map(s => (
                      <tr key={s.id}>
                        <td style={{ fontWeight: '600' }}>{s.name}</td>
                        <td>{s.contact_name || <span style={{ color: 'var(--text-muted)' }}>N/A</span>}</td>
                        <td>{s.email || <span style={{ color: 'var(--text-muted)' }}>N/A</span>}</td>
                        <td>{s.phone || <span style={{ color: 'var(--text-muted)' }}>N/A</span>}</td>
                        <td>{s.products_count} distinct item(s)</td>
                        <td>{s.total_stock_provided} total stock units</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  tabsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap'
  },
  tabButtons: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap'
  },
  printBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  overviewGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '2rem'
  },
  miniCard: {
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    padding: '1.25rem',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center'
  },
  miniTitle: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  miniValue: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: '#ffffff',
    marginTop: '6px'
  },
  splitGrid: {
    display: 'flex',
    gap: '1.5rem',
    flexWrap: 'wrap'
  },
  errorBox: {
    backgroundColor: 'var(--danger-glow)',
    border: '1px solid rgba(244, 63, 94, 0.2)',
    color: '#fca5a5',
    padding: '1rem',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center'
  }
};

export default Reports;
