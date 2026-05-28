import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const ProductManagement = () => {
  const { fetchWithAuth, user, apiUrl } = useAuth();
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [currentProduct, setCurrentProduct] = useState({
    id: '',
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    supplier_id: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [productsData, suppliersData] = await Promise.all([
        fetchWithAuth('/products'),
        fetchWithAuth('/suppliers')
      ]);
      setProducts(productsData);
      setSuppliers(suppliersData);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch product records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAddModal = () => {
    setModalMode('add');
    setCurrentProduct({
      id: '',
      name: '',
      description: '',
      price: '',
      stock_quantity: '',
      supplier_id: ''
    });
    setImageFile(null);
    setImagePreview(null);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setModalMode('edit');
    setCurrentProduct({
      id: product.id,
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      stock_quantity: product.stock_quantity || '',
      supplier_id: product.supplier_id || ''
    });
    setImageFile(null);
    setImagePreview(product.image_url ? `http://localhost:5000${product.image_url}` : null);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormError('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentProduct(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentProduct.name.trim() || currentProduct.price === '' || currentProduct.stock_quantity === '') {
      setFormError('Name, price, and stock quantity are required.');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      // Use FormData for file upload support
      const formData = new FormData();
      formData.append('name', currentProduct.name.trim());
      formData.append('description', currentProduct.description.trim());
      formData.append('price', parseFloat(currentProduct.price));
      formData.append('stock_quantity', parseInt(currentProduct.stock_quantity));
      if (currentProduct.supplier_id) {
        formData.append('supplier_id', parseInt(currentProduct.supplier_id));
      }
      if (imageFile) {
        formData.append('image', imageFile);
      }

      if (modalMode === 'add') {
        await fetchWithAuth('/products', {
          method: 'POST',
          body: formData
        });
      } else {
        await fetchWithAuth(`/products/${currentProduct.id}`, {
          method: 'PUT',
          body: formData
        });
      }

      await loadData();
      handleCloseModal();
    } catch (err) {
      console.error(err);
      setFormError(err.message || 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await fetchWithAuth(`/products/${id}`, {
        method: 'DELETE'
      });
      await loadData();
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to delete product.');
    }
  };

  // Search filtering
  const filteredProducts = products.filter(p => {
    const query = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(query) ||
      (p.description && p.description.toLowerCase().includes(query)) ||
      (p.supplier_name && p.supplier_name.toLowerCase().includes(query))
    );
  });

  const getStockBadge = (quantity) => {
    if (quantity <= 0) {
      return <span className="badge badge-danger">Out of Stock</span>;
    }
    if (quantity <= 10) {
      return <span className="badge badge-warning">Low Stock ({quantity})</span>;
    }
    return <span className="badge badge-success">{quantity} in stock</span>;
  };

  const isPrivileged = user?.role === 'admin' || user?.role === 'manager';

  return (
    <div>
      <div style={styles.actionHeader}>
        <div style={{ position: 'relative', width: '300px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            width="18"
            height="18"
            style={styles.searchIcon}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="18" height="18">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Product
        </button>
      </div>

      {loading ? (
        <div className="loading-spinner"></div>
      ) : error ? (
        <div style={styles.errorBox}>{error}</div>
      ) : filteredProducts.length === 0 ? (
        <div className="card text-center" style={{ padding: '3rem 1.5rem' }}>
          <p>No products found matching your search term.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Image</th>
                <th>Product Name</th>
                <th>Supplier</th>
                <th>Price</th>
                <th>Stock Status</th>
                <th style={{ width: '120px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(product => (
                <tr key={product.id}>
                  <td>
                    {product.image_url ? (
                      <img
                        src={`http://localhost:5000${product.image_url}`}
                        alt={product.name}
                        style={styles.productThumbnail}
                      />
                    ) : (
                      <div style={styles.fallbackThumbnail}>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ fontWeight: '600' }}>{product.name}</div>
                    {product.description && <div style={styles.productDesc}>{product.description}</div>}
                  </td>
                  <td>
                    {product.supplier_name ? (
                      <span className="badge badge-primary">{product.supplier_name}</span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>None</span>
                    )}
                  </td>
                  <td style={{ fontWeight: '700' }}>{parseFloat(product.price).toLocaleString()} RWF</td>
                  <td>{getStockBadge(product.stock_quantity)}</td>
                  <td>
                    <div style={styles.actionsCell}>
                      <button
                        className="btn btn-secondary btn-icon"
                        onClick={() => handleOpenEditModal(product)}
                        title="Edit Product"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      {isPrivileged && (
                        <button
                          className="btn btn-danger btn-icon"
                          onClick={() => handleDelete(product.id)}
                          title="Delete Product"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CRUD MODAL */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>{modalMode === 'add' ? 'Add New Product' : 'Edit Product Specifications'}</h3>
              <button className="modal-close-btn" onClick={handleCloseModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && <div style={styles.formErrorAlert}>{formError}</div>}

                <div className="form-group">
                  <label className="form-label">Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    className="form-input"
                    value={currentProduct.name}
                    onChange={handleInputChange}
                    placeholder="Enter product title"
                    required
                    disabled={submitting}
                  />
                </div>

                <div style={styles.formRow}>
                  <div className="form-group flex-1">
                    <label className="form-label">Price (RWF) *</label>
                    <input
                      type="number"
                      name="price"
                      min="0"
                      step="0.01"
                      className="form-input"
                      value={currentProduct.price}
                      onChange={handleInputChange}
                      placeholder="0.00"
                      required
                      disabled={submitting}
                    />
                  </div>

                  <div className="form-group flex-1">
                    <label className="form-label">Stock Quantity *</label>
                    <input
                      type="number"
                      name="stock_quantity"
                      min="0"
                      className="form-input"
                      value={currentProduct.stock_quantity}
                      onChange={handleInputChange}
                      placeholder="0"
                      required
                      disabled={submitting}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Supplier</label>
                  <select
                    name="supplier_id"
                    className="form-select"
                    value={currentProduct.supplier_id}
                    onChange={handleInputChange}
                    disabled={submitting}
                  >
                    <option value="">-- Select Supplier --</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    className="form-input"
                    rows="3"
                    value={currentProduct.description}
                    onChange={handleInputChange}
                    placeholder="Enter short description of the item..."
                    style={{ resize: 'vertical' }}
                    disabled={submitting}
                  ></textarea>
                </div>

                <div className="form-group">
                  <label className="form-label">Product Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-input"
                    onChange={handleFileChange}
                    disabled={submitting}
                    style={{ padding: '0.5rem' }}
                  />
                  {imagePreview && (
                    <div style={styles.imagePreviewWrapper}>
                      <img src={imagePreview} alt="Preview" style={styles.imagePreview} />
                      <button
                        type="button"
                        style={styles.removeImageBtn}
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview(null);
                        }}
                      >
                        &times;
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal} disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  actionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
    gap: '1rem',
    flexWrap: 'wrap'
  },
  searchIcon: {
    position: 'absolute',
    left: '0.85rem',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)'
  },
  productThumbnail: {
    width: '48px',
    height: '48px',
    objectFit: 'cover',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)'
  },
  fallbackThumbnail: {
    width: '48px',
    height: '48px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-tertiary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-muted)'
  },
  productDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    marginTop: '4px',
    maxWidth: '300px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  actionsCell: {
    display: 'flex',
    gap: '0.5rem'
  },
  errorBox: {
    backgroundColor: 'var(--danger-glow)',
    border: '1px solid rgba(244, 63, 94, 0.2)',
    color: '#fca5a5',
    padding: '1rem',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center'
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
  formRow: {
    display: 'flex',
    gap: '1rem'
  },
  imagePreviewWrapper: {
    position: 'relative',
    marginTop: '1rem',
    width: '120px',
    height: '120px',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-sm)',
    overflow: 'hidden'
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  removeImageBtn: {
    position: 'absolute',
    top: '4px',
    right: '4px',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    color: '#ffffff',
    border: 'none',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '1rem',
    lineHeight: '1'
  }
};

export default ProductManagement;
