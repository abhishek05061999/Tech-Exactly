import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import './ProductsPage.css';

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    basePrice: '',
    baseCost: '',
    category: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Update product
        await api.put(`/products/${editingId}`, formData);
      } else {
        // Create new product
        await api.post('/products', formData);
      }
      setFormData({
        name: '',
        description: '',
        basePrice: '',
        baseCost: '',
        category: ''
      });
      setEditingId(null);
      setShowForm(false);
      fetchProducts();
    } catch (error) {
      console.error('Failed to save product:', error);
    }
  };

  const handleEditProduct = (product) => {
    setEditingId(product._id);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      basePrice: product.basePrice ? String(product.basePrice) : '',
      baseCost: product.baseCost ? String(product.baseCost) : '',
      category: product.category || ''
    });
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({
      name: '',
      description: '',
      basePrice: '',
      baseCost: '',
      category: ''
    });
    setShowForm(false);
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await api.delete(`/products/${id}`);
        fetchProducts();
      } catch (error) {
        console.error('Failed to delete product:', error);
      }
    }
  };

  if (loading) return <div className="loading">Loading products...</div>;

  return (
    <div className="products-page">
      <div className="page-header">
        <h1>Products</h1>
        <button className="btn-primary" onClick={() => {
          if (showForm) {
            handleCancel();
          } else {
            setShowForm(true);
          }
        }}>
          {showForm ? 'Cancel' : '+ Add Product'}
        </button>
      </div>

      {showForm && (
        <div className="card form-container">
          <h2>{editingId ? 'Edit Product' : 'New Product'}</h2>
          <form onSubmit={handleAddProduct}>
            <div className="form-row">
              <input
                type="text"
                name="name"
                placeholder="Product Name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
              <input
                type="text"
                name="category"
                placeholder="Category"
                value={formData.category}
                onChange={handleInputChange}
              />
            </div>
            <textarea
              name="description"
              placeholder="Description"
              value={formData.description}
              onChange={handleInputChange}
              rows="2"
            />
            <div className="form-row">
              <input
                type="number"
                name="basePrice"
                placeholder="Price"
                value={formData.basePrice}
                onChange={handleInputChange}
                required
              />
              <input
                type="number"
                name="baseCost"
                placeholder="Cost"
                value={formData.baseCost}
                onChange={handleInputChange}
              />
            </div>
            <button type="submit" className="btn-primary">
              {editingId ? 'Update Product' : 'Create Product'}
            </button>
          </form>
        </div>
      )}

      <div className="products-grid">
        {products.map(product => (
          <div key={product._id} className="card product-card">
            <h3>{product.name}</h3>
            <p className="category">{product.category || 'Uncategorized'}</p>
            <p className="description">{product.description}</p>
            <div className="product-meta">
              <span className="price">${product.basePrice}</span>
            </div>
            <div className="product-actions">
              <button 
                className="btn-small" 
                onClick={() => handleEditProduct(product)}
              >
                Edit
              </button>
              <button 
                className="btn-small btn-danger" 
                onClick={() => handleDeleteProduct(product._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && !loading && (
        <div className="empty-state">
          <p>No products yet. Create your first product!</p>
        </div>
      )}
    </div>
  );
}

export default ProductsPage;
