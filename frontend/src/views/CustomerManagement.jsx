import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const CustomerManagement = () => {
  const { fetchWithAuth, user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [currentCustomer, setCurrentCustomer] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadCustomers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchWithAuth('/customers');
      setCustomers(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch customers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleOpenAddModal = () => {
    setModalMode('add');
    setCurrentCustomer({
      id: '',
      name: '',
      email: '',
      phone: '',
      address: ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (customer) => {
    setModalMode('edit');
    setCurrentCustomer({
      id: customer.id,
      name: customer.name || '',
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormError('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentCustomer(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentCustomer.name.trim()) {
      setFormError('Customer name is required.');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      const body = {
        name: currentCustomer.name.trim(),
        email: currentCustomer.email.trim() || null,
        phone: currentCustomer.phone.trim() || null,
        address: currentCustomer.address.trim() || null
      };

      if (modalMode === 'add') {
        await fetchWithAuth('/customers', {
          method: 'POST',
          body: JSON.stringify(body)
        });
      } else {
        await fetchWithAuth(`/customers/${currentCustomer.id}`, {
          method: 'PUT',
          body: JSON.stringify(body)
        });
      }

      await loadCustomers();
      handleCloseModal();
    } catch (err) {
      console.error(err);
      setFormError(err.message || 'Failed to save customer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) {
      return;
    }

    try {
      await fetchWithAuth(`/customers/${id}`, {
        method: 'DELETE'
      });
      await loadCustomers();
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to delete customer.');
    }
  };

  // Search filtering
  const filteredCustomers = customers.filter(c => {
    const query = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(query) ||
      (c.email && c.email.toLowerCase().includes(query)) ||
      (c.phone && c.phone.includes(query))
    );
  });

  const isPrivileged = user?.role === 'admin' || user?.role === 'manager';

  return (
    <div>
      <div style={styles.actionHeader}>
        <div style={{ position: 'relative', width: '300px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search customers..."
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
          Add Customer
        </button>
      </div>

      {loading ? (
        <div className="loading-spinner"></div>
      ) : error ? (
        <div style={styles.errorBox}>{error}</div>
      ) : filteredCustomers.length === 0 ? (
        <div className="card text-center" style={{ padding: '3rem 1.5rem' }}>
          <p>No customers found matching your query.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th style={{ width: '120px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map(customer => (
                <tr key={customer.id}>
                  <td style={{ fontWeight: '600' }}>{customer.name}</td>
                  <td>{customer.email || <span style={{ color: 'var(--text-muted)' }}>N/A</span>}</td>
                  <td>{customer.phone || <span style={{ color: 'var(--text-muted)' }}>N/A</span>}</td>
                  <td>{customer.address || <span style={{ color: 'var(--text-muted)' }}>N/A</span>}</td>
                  <td>
                    <div style={styles.actionsCell}>
                      <button
                        className="btn btn-secondary btn-icon"
                        onClick={() => handleOpenEditModal(customer)}
                        title="Edit Customer"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      {isPrivileged && (
                        <button
                          className="btn btn-danger btn-icon"
                          onClick={() => handleDelete(customer.id)}
                          title="Delete Customer"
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
          <div className="modal-content">
            <div className="modal-header">
              <h3>{modalMode === 'add' ? 'Register New Customer' : 'Edit Customer Details'}</h3>
              <button className="modal-close-btn" onClick={handleCloseModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && <div style={styles.formErrorAlert}>{formError}</div>}

                <div className="form-group">
                  <label className="form-label">Customer Name *</label>
                  <input
                    type="text"
                    name="name"
                    className="form-input"
                    value={currentCustomer.name}
                    onChange={handleInputChange}
                    placeholder="Enter full name"
                    required
                    disabled={submitting}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    className="form-input"
                    value={currentCustomer.email}
                    onChange={handleInputChange}
                    placeholder="example@mail.com"
                    disabled={submitting}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    className="form-input"
                    value={currentCustomer.phone}
                    onChange={handleInputChange}
                    placeholder="e.g. +250788000000"
                    disabled={submitting}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Home Address</label>
                  <textarea
                    name="address"
                    className="form-input"
                    rows="3"
                    value={currentCustomer.address}
                    onChange={handleInputChange}
                    placeholder="Enter customer address details..."
                    style={{ resize: 'vertical' }}
                    disabled={submitting}
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal} disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save Customer'}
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
  }
};

export default CustomerManagement;
