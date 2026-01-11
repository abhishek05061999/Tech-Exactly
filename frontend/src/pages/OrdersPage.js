import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import './OrdersPage.css';

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    items: [{ productId: '', variantId: '', quantity: 1, unitPrice: 0 }],
    customerId: '',
    notes: ''
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddOrder = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Update existing order
        await api.put(`/orders/${editingId}`, formData);
        setEditingId(null);
      } else {
        // Create new order
        await api.post('/orders', formData);
      }
      setFormData({
        items: [{ productId: '', variantId: '', quantity: 1, unitPrice: 0 }],
        customerId: '',
        notes: ''
      });
      setShowForm(false);
      fetchOrders();
    } catch (error) {
      console.error('Failed to save order:', error);
    }
  };

  const handleEditOrder = (order) => {
    setEditingId(order._id);
    setFormData({
      items: order.items || [],
      customerId: order.customerId || '',
      notes: order.notes || ''
    });
    setShowForm(true);
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
    } catch (error) {
      console.error('Failed to update order:', error);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      items: [{ productId: '', variantId: '', quantity: 1, unitPrice: 0 }],
      customerId: '',
      notes: ''
    });
  };

  if (loading) return <div className="loading">Loading orders...</div>;

  const getStatusColor = (status) => {
    const colors = {
      draft: '#95a5a6',
      sent: '#f39c12',
      confirmed: '#3498db',
      received: '#27ae60',
      cancelled: '#e74c3c'
    };
    return colors[status] || '#95a5a6';
  };

  return (
    <div className="orders-page">
      <div className="page-header">
        <h1>Orders</h1>
        {!showForm && (
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            + New Order
          </button>
        )}
      </div>

      {showForm && (
        <div className="card form-container">
          <h2>{editingId ? 'Edit Order' : 'Create Order'}</h2>
          <form onSubmit={handleAddOrder}>
            <input
              type="text"
              placeholder="Customer ID"
              value={formData.customerId}
              onChange={(e) => setFormData({...formData, customerId: e.target.value})}
            />
            <textarea
              placeholder="Notes"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              rows="3"
            />
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingId ? 'Update Order' : 'Create Order'}
              </button>
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="orders-list">
        {orders.map(order => (
          <div key={order._id} className="card order-card">
            <div className="order-header">
              <div>
                <h3>{order.orderNumber}</h3>
                <p className="customer">Customer: {order.customerId || 'N/A'}</p>
              </div>
              <div className="order-info">
                <span className="amount">${order.totalAmount?.toFixed(2) || 0}</span>
                <span className="status" style={{ backgroundColor: getStatusColor(order.status) }}>
                  {order.status}
                </span>
              </div>
            </div>

            <div className="order-items">
              <strong>Items: {order.items?.length || 0}</strong>
              {order.notes && <p className="notes">Notes: {order.notes}</p>}
            </div>

            <div className="order-actions">
              <select 
                value={order.status}
                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                className="status-select"
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="confirmed">Confirmed</option>
                <option value="received">Received</option>
                <option value="cancelled">Cancelled</option>
              </select>
              {order.status === 'draft' && (
                <button 
                  className="btn-small"
                  onClick={() => handleEditOrder(order)}
                >
                  Edit
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {orders.length === 0 && !loading && (
        <div className="empty-state">
          <p>No orders yet. Create your first order!</p>
        </div>
      )}
    </div>
  );
}

export default OrdersPage;
