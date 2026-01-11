import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import './DashboardPage.css';

function DashboardPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await api.get('/analytics/dashboard');
        setMetrics(response.data);
      } catch (error) {
        console.error('Failed to fetch metrics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <div className="grid">
        <div className="card metric-card">
          <h3>Total Inventory Value</h3>
          <p className="metric-value">${(metrics?.inventoryValue || 0).toFixed(2)}</p>
        </div>
        <div className="card metric-card">
          <h3>Low Stock Items</h3>
          <p className="metric-value warning">{metrics?.lowStockCount || 0}</p>
        </div>
        <div className="card metric-card">
          <h3>Active Products</h3>
          <p className="metric-value">{metrics?.productCount || 0}</p>
        </div>
        <div className="card metric-card">
          <h3>Total Orders</h3>
          <p className="metric-value">{metrics?.orderCount || 0}</p>
        </div>
      </div>

      {metrics?.topSellers && metrics.topSellers.length > 0 && (
        <div className="card">
          <h2>Top Sellers</h2>
          <div className="sellers-list">
            {metrics.topSellers.map(seller => (
              <div key={seller.id} className="seller-item">
                <span className="name">{seller.name}</span>
                <span className="stock">Stock: {seller.stock}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {metrics?.recentOrders && metrics.recentOrders.length > 0 && (
        <div className="card">
          <h2>Recent Orders</h2>
          <div className="orders-list">
            {metrics.recentOrders.map(order => (
              <div key={order._id} className="order-item">
                <span className="order-no">{order.orderNumber}</span>
                <span className="amount">${order.totalAmount}</span>
                <span className="status">{order.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
