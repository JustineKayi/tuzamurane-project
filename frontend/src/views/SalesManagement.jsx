import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const SalesManagement = () => {
  const { fetchWithAuth, user } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState('pos'); // 'pos' or 'history'
  
  // Data lists
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [salesHistory, setSalesHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // POS states
  const [cart, setCart] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [posSearchQuery, setPosSearchQuery] = useState('');
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // Receipt Modal states
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [receiptDetails, setReceiptDetails] = useState(null); // { sale: {}, items: [] }
  const [receiptLoading, setReceiptLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [productsData, customersData, salesData] = await Promise.all([
        fetchWithAuth('/products'),
        fetchWithAuth('/customers'),
        fetchWithAuth('/sales')
      ]);
      setProducts(productsData);
      setCustomers(customersData);
      setSalesHistory(salesData);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch sales requirements data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Cart operations
  const addToCart = (product) => {
    if (product.stock_quantity <= 0) return;

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product_id === product.id);
      if (existingItem) {
        if (existingItem.quantity >= product.stock_quantity) {
          alert(`Cannot add more. Only ${product.stock_quantity} items in stock.`);
          return prevCart;
        }
        return prevCart.map(item =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [...prevCart, {
          product_id: product.id,
          name: product.name,
          price: parseFloat(product.price),
          stock_quantity: product.stock_quantity,
          quantity: 1
        }];
      }
    });
  };

  const updateQuantity = (productId, amount) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.product_id === productId) {
          const newQty = item.quantity + amount;
          if (newQty <= 0) return null;
          if (newQty > item.stock_quantity) {
            alert(`Cannot exceed available stock of ${item.stock_quantity}.`);
            return item;
          }
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter(Boolean);
    });
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.product_id !== productId));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      setCheckoutError('Your cart is empty.');
      return;
    }

    setCheckoutSubmitting(true);
    setCheckoutError('');

    try {
      const payload = {
        customer_id: selectedCustomerId ? parseInt(selectedCustomerId) : null,
        items: cart.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity
        }))
      };

      const data = await fetchWithAuth('/sales', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      // Clear Cart
      setCart([]);
      setSelectedCustomerId('');
      
      // Load receipt directly
      await handleViewReceipt(data.saleId);
      
      // Refresh catalog data
      await loadData();
    } catch (err) {
      console.error(err);
      setCheckoutError(err.message || 'Checkout failed. Verify item stocks.');
    } finally {
      setCheckoutSubmitting(false);
    }
  };

  const handleViewReceipt = async (saleId) => {
    setReceiptLoading(true);
    setIsReceiptOpen(true);
    setReceiptDetails(null);
    try {
      const data = await fetchWithAuth(`/sales/${saleId}`);
      setReceiptDetails(data);
    } catch (err) {
      console.error(err);
      alert('Failed to load receipt details.');
      setIsReceiptOpen(false);
    } finally {
      setReceiptLoading(false);
    }
  };

  const handlePrint = () => {
    const printContent = document.getElementById('receipt-print-area').innerHTML;
    const originalContent = document.body.innerHTML;
    
    // Simple popup print window to avoid blowing up React state
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    printWindow.document.write(`
      <html>
        <head>
          <title>Sales Receipt</title>
          <style>
            body { font-family: monospace; padding: 20px; color: #000000; background-color: #ffffff; }
            .receipt-header { text-align: center; margin-bottom: 20px; }
            .receipt-title { font-size: 1.5rem; font-weight: bold; margin-bottom: 5px; }
            .receipt-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
            .receipt-divider { border-bottom: 1px dashed #000; margin: 15px 0; }
            table { width: 100%; border-collapse: collapse; }
            th { text-align: left; border-bottom: 1px solid #000; padding-bottom: 5px; }
            td { padding: 5px 0; }
            .text-right { text-align: right; }
          </style>
        </head>
        <body>
          ${printContent}
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // POS Product Searching
  const filteredPOSProducts = products.filter(p => {
    const query = posSearchQuery.toLowerCase();
    return p.name.toLowerCase().includes(query) || (p.description && p.description.toLowerCase().includes(query));
  });

  if (loading) {
    return <div className="loading-spinner"></div>;
  }

  if (error) {
    return <div className="card text-center" style={styles.errorBox}>{error}</div>;
  }

  return (
    <div>
      {/* Sub Tabs */}
      <div style={styles.subTabNav}>
        <button
          style={{
            ...styles.subTabLink,
            ...(activeSubTab === 'pos' ? styles.subTabLinkActive : {})
          }}
          onClick={() => setActiveSubTab('pos')}
        >
          Point of Sale Checkout
        </button>
        <button
          style={{
            ...styles.subTabLink,
            ...(activeSubTab === 'history' ? styles.subTabLinkActive : {})
          }}
          onClick={() => setActiveSubTab('history')}
        >
          Transaction History
        </button>
      </div>

      {activeSubTab === 'pos' ? (
        <div style={styles.posLayout}>
          {/* Products Panel (Left) */}
          <div style={styles.posProductsPanel}>
            <div className="card-header" style={{ borderBottom: 'none', marginBottom: '1rem', paddingBottom: 0 }}>
              <h3>Product Catalog</h3>
              <div style={{ position: 'relative', width: '220px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Filter products..."
                  value={posSearchQuery}
                  onChange={(e) => setPosSearchQuery(e.target.value)}
                  style={{ paddingLeft: '2.25rem', paddingRight: '0.5rem', paddingByte: '0.5rem', fontSize: '0.875rem' }}
                />
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  width="16"
                  height="16"
                  style={styles.posSearchIcon}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            {filteredPOSProducts.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>No products found.</p>
            ) : (
              <div style={styles.productCatalogGrid}>
                {filteredPOSProducts.map(product => {
                  const outOfStock = product.stock_quantity <= 0;
                  return (
                    <div
                      key={product.id}
                      className="card"
                      style={{
                        ...styles.productCard,
                        opacity: outOfStock ? 0.6 : 1,
                        cursor: outOfStock ? 'not-allowed' : 'pointer'
                      }}
                      onClick={() => !outOfStock && addToCart(product)}
                    >
                      <div style={styles.catalogImageWrapper}>
                        {product.image_url ? (
                          <img
                            src={`http://localhost:5000${product.image_url}`}
                            alt={product.name}
                            style={styles.catalogImage}
                          />
                        ) : (
                          <div style={styles.catalogFallbackImage}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="36" height="36">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                          </div>
                        )}
                        {outOfStock && (
                          <div style={styles.outOfStockOverlay}>
                            <span>SOLD OUT</span>
                          </div>
                        )}
                      </div>
                      <div style={styles.catalogDetails}>
                        <div style={styles.catalogName}>{product.name}</div>
                        <div style={styles.catalogPrice}>{parseFloat(product.price).toLocaleString()} RWF</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            Stock: {product.stock_quantity}
                          </span>
                          {product.stock_quantity > 0 && product.stock_quantity <= 10 && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--warning)', fontWeight: '600' }}>Low Stock</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Cart Panel (Right) */}
          <div className="card" style={styles.posCartPanel}>
            <div className="card-header">
              <h3>Shopping Cart ({cart.length} items)</h3>
              {cart.length > 0 && (
                <button className="btn btn-secondary btn-icon" onClick={() => setCart([])}>
                  Clear
                </button>
              )}
            </div>

            {checkoutError && <div style={styles.formErrorAlert}>{checkoutError}</div>}

            <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              {/* Customer Selection */}
              <div className="form-group">
                <label className="form-label">Associate Customer</label>
                <select
                  className="form-select"
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  disabled={checkoutSubmitting}
                >
                  <option value="">-- Walk-in Client (Anonymous) --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone || 'No phone'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Cart List */}
              <div style={styles.cartItemsWrapper}>
                {cart.length === 0 ? (
                  <div style={styles.emptyCartMessage}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="48" height="48" style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <p>Select products from the catalog to build cart.</p>
                  </div>
                ) : (
                  <div style={styles.cartList}>
                    {cart.map(item => (
                      <div key={item.product_id} style={styles.cartItem}>
                        <div style={{ flex: 1 }}>
                          <div style={styles.cartItemName}>{item.name}</div>
                          <div style={styles.cartItemMeta}>
                            {item.price.toLocaleString()} RWF &times; {item.quantity}
                          </div>
                        </div>
                        <div style={styles.cartItemControls}>
                          <button
                            type="button"
                            style={styles.qtyBtn}
                            onClick={() => updateQuantity(item.product_id, -1)}
                            disabled={checkoutSubmitting}
                          >
                            -
                          </button>
                          <span style={styles.cartQtyText}>{item.quantity}</span>
                          <button
                            type="button"
                            style={styles.qtyBtn}
                            onClick={() => updateQuantity(item.product_id, 1)}
                            disabled={checkoutSubmitting}
                          >
                            +
                          </button>
                          
                          <button
                            type="button"
                            style={styles.cartDeleteBtn}
                            onClick={() => removeFromCart(item.product_id)}
                            disabled={checkoutSubmitting}
                          >
                            &times;
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* POS Summary */}
              {cart.length > 0 && (
                <div style={styles.cartSummary}>
                  <div style={styles.summaryRow}>
                    <span>Subtotal:</span>
                    <span>{calculateTotal().toLocaleString()} RWF</span>
                  </div>
                  <div style={styles.summaryRow}>
                    <span>Tax (0% VAT):</span>
                    <span>0 RWF</span>
                  </div>
                  <div style={{ ...styles.summaryRow, borderTop: '1px solid var(--border-color)', paddingTop: '10px', marginTop: '5px', fontWeight: '800', fontSize: '1.2rem', color: '#ffffff' }}>
                    <span>Total Amount:</span>
                    <span>{calculateTotal().toLocaleString()} RWF</span>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-success w-full"
                    disabled={checkoutSubmitting}
                    style={{ marginTop: '1.5rem', height: '48px', fontSize: '1rem' }}
                  >
                    {checkoutSubmitting ? 'Processing Transaction...' : 'Complete POS Sale'}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      ) : (
        /* Sales History Tab */
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Receipt Number</th>
                <th>Client Name</th>
                <th>Transaction Date</th>
                <th>Cashier Log</th>
                <th>Revenue</th>
                <th>Invoice</th>
              </tr>
            </thead>
            <tbody>
              {salesHistory.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3rem' }}>No sales logs found.</td>
                </tr>
              ) : (
                salesHistory.map(sale => (
                  <tr key={sale.id}>
                    <td style={{ fontWeight: '600', color: 'var(--primary)' }}>{sale.receipt_number}</td>
                    <td>{sale.customer_name || <span style={{ color: 'var(--text-muted)' }}>Walk-in Client</span>}</td>
                    <td>{new Date(sale.sale_date).toLocaleString()}</td>
                    <td>
                      <span className="badge badge-primary">{sale.cashier_name}</span>
                    </td>
                    <td style={{ fontWeight: '700' }}>{parseFloat(sale.total_amount).toLocaleString()} RWF</td>
                    <td>
                      <button
                        className="btn btn-secondary btn-icon"
                        onClick={() => handleViewReceipt(sale.id)}
                        title="View Receipt"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Receipt
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* PRINT RECEIPT MODAL */}
      {isReceiptOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <h3>Sales Transaction Receipt</h3>
              <button className="modal-close-btn" onClick={() => setIsReceiptOpen(false)}>&times;</button>
            </div>
            
            <div className="modal-body" style={{ backgroundColor: '#ffffff', color: '#000000', padding: '2rem' }}>
              {receiptLoading ? (
                <div style={{ color: '#000000', textAlign: 'center', padding: '2rem' }}>Loading receipt...</div>
              ) : receiptDetails ? (
                <div id="receipt-print-area" style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                  {/* Cooperative Header */}
                  <div style={{ textAlign: 'center', marginBottom: '15px' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Tuzamurane Cooperative</div>
                    <div style={{ fontSize: '0.8rem' }}>Agricultural &amp; Consumer Trade</div>
                    <div style={{ fontSize: '0.8rem' }}>Musanze, Northern Province, Rwanda</div>
                    <div style={{ fontSize: '0.8rem' }}>Tel: +250 788 123 456</div>
                  </div>

                  <div style={{ borderBottom: '1px dashed #000000', margin: '12px 0' }}></div>

                  {/* Metadata */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>Receipt No:</span>
                    <span style={{ fontWeight: 'bold' }}>{receiptDetails.sale.receipt_number}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>Date:</span>
                    <span>{new Date(receiptDetails.sale.sale_date).toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>Cashier:</span>
                    <span>{receiptDetails.sale.cashier_name}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>Customer:</span>
                    <span>{receiptDetails.sale.customer_name || 'Walk-in Client'}</span>
                  </div>
                  {receiptDetails.sale.customer_phone && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span>Tel:</span>
                      <span>{receiptDetails.sale.customer_phone}</span>
                    </div>
                  )}

                  <div style={{ borderBottom: '1px dashed #000000', margin: '12px 0' }}></div>

                  {/* Items List */}
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                    <thead>
                      <tr>
                        <th style={{ borderBottom: '1px solid #000000', paddingBottom: '4px', color: '#000000' }}>Item</th>
                        <th style={{ borderBottom: '1px solid #000000', paddingBottom: '4px', textAlign: 'right', color: '#000000' }}>Qty</th>
                        <th style={{ borderBottom: '1px solid #000000', paddingBottom: '4px', textAlign: 'right', color: '#000000' }}>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {receiptDetails.items.map(item => (
                        <tr key={item.id}>
                          <td style={{ padding: '6px 0', verticalAlign: 'top' }}>
                            <div>{item.product_name}</div>
                            <div style={{ fontSize: '0.75rem', color: '#555555' }}>
                              {parseFloat(item.unit_price).toLocaleString()} RWF
                            </div>
                          </td>
                          <td style={{ padding: '6px 0', textAlign: 'right', verticalAlign: 'top' }}>
                            {item.quantity}
                          </td>
                          <td style={{ padding: '6px 0', textAlign: 'right', verticalAlign: 'top' }}>
                            {parseFloat(item.subtotal).toLocaleString()} RWF
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div style={{ borderBottom: '1px dashed #000000', margin: '12px 0' }}></div>

                  {/* Totals */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1rem' }}>
                    <span>TOTAL:</span>
                    <span>{parseFloat(receiptDetails.sale.total_amount).toLocaleString()} RWF</span>
                  </div>

                  <div style={{ borderBottom: '1px dashed #000000', margin: '15px 0 10px 0' }}></div>
                  <div style={{ textAlign: 'center', fontSize: '0.75rem', fontStyle: 'italic' }}>
                    Thank you for buying from Tuzamurane Cooperative!<br/>
                    Umurimo unoze, Iterambere Rirambye.
                  </div>
                </div>
              ) : (
                <div style={{ color: '#000000', textAlign: 'center' }}>No receipt details loaded.</div>
              )}
            </div>
            
            <div className="modal-footer" style={{ padding: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setIsReceiptOpen(false)}>
                Close
              </button>
              {receiptDetails && (
                <button type="button" className="btn btn-primary" onClick={handlePrint}>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Print Receipt
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  subTabNav: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1.5rem',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '0.5rem'
  },
  subTabLink: {
    background: 'none',
    border: 'none',
    color: 'var(--text-secondary)',
    fontSize: '1rem',
    fontWeight: '600',
    padding: '0.5rem 1rem',
    cursor: 'pointer',
    position: 'relative',
    transition: 'color var(--transition-fast)'
  },
  subTabLinkActive: {
    color: 'var(--primary)',
    borderBottom: '2px solid var(--primary)',
    marginBottom: '-0.625rem'
  },
  posLayout: {
    display: 'flex',
    gap: '1.5rem',
    flexWrap: 'wrap'
  },
  posProductsPanel: {
    flex: 2,
    minWidth: '320px'
  },
  posCartPanel: {
    flex: 1,
    minWidth: '300px',
    display: 'flex',
    flexDirection: 'column',
    minHeight: '500px'
  },
  posSearchIcon: {
    position: 'absolute',
    left: '0.75rem',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)'
  },
  productCatalogGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '1rem',
    marginTop: '1rem'
  },
  productCard: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    transition: 'all var(--transition-fast)'
  },
  catalogImageWrapper: {
    position: 'relative',
    height: '110px',
    backgroundColor: 'var(--bg-tertiary)'
  },
  catalogImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  catalogFallbackImage: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-muted)'
  },
  outOfStockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ef4444',
    fontWeight: '800',
    fontSize: '0.9rem',
    letterSpacing: '1px'
  },
  catalogDetails: {
    padding: '0.85rem',
    display: 'flex',
    flexDirection: 'column',
    flex: 1
  },
  catalogName: {
    fontWeight: '600',
    fontSize: '0.9rem',
    color: 'var(--text-primary)',
    lineHeight: '1.3',
    minHeight: '2.6rem',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden'
  },
  catalogPrice: {
    fontWeight: '700',
    fontSize: '0.95rem',
    color: '#ffffff',
    marginTop: 'auto'
  },
  cartItemsWrapper: {
    flex: 1,
    overflowY: 'auto',
    margin: '1.25rem 0',
    border: '1px dashed var(--border-color)',
    borderRadius: 'var(--radius-md)',
    minHeight: '200px'
  },
  emptyCartMessage: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1.5rem',
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontSize: '0.875rem'
  },
  cartList: {
    display: 'flex',
    flexDirection: 'column',
    padding: '0.5rem'
  },
  cartItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.75rem 0.5rem',
    borderBottom: '1px solid var(--border-color)',
    gap: '0.5rem'
  },
  cartItemName: {
    fontWeight: '600',
    fontSize: '0.875rem'
  },
  cartItemMeta: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: '2px'
  },
  cartItemControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  qtyBtn: {
    width: '24px',
    height: '24px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-tertiary)',
    color: 'var(--text-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '0.875rem'
  },
  cartQtyText: {
    width: '20px',
    textAlign: 'center',
    fontSize: '0.85rem',
    fontWeight: '600'
  },
  cartDeleteBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--danger)',
    cursor: 'pointer',
    fontSize: '1.25rem',
    padding: '0 4px',
    marginLeft: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cartSummary: {
    marginTop: 'auto',
    backgroundColor: 'var(--bg-primary)',
    padding: '1rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-color)'
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    marginBottom: '6px'
  },
  formErrorAlert: {
    backgroundColor: 'var(--danger-glow)',
    border: '1px solid rgba(244, 63, 94, 0.2)',
    color: '#fca5a5',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
    marginBottom: '1rem',
    fontSize: '0.875rem'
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

export default SalesManagement;
