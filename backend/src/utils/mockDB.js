// In-memory mock database for testing without MongoDB
const mockDB = {
  tenants: new Map(),
  users: new Map(),
  products: new Map(),
  orders: new Map(),
  stockMovements: new Map(),
  nextTenantId: 1,
  nextUserId: 1
};

const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

module.exports = {
  mockDB,
  
  // Tenant operations
  saveTenant: (tenantData) => {
    const id = generateId();
    const tenant = {
      _id: id,
      ...tenantData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    mockDB.tenants.set(id, tenant);
    return tenant;
  },
  
  findTenant: (query) => {
    for (let [id, tenant] of mockDB.tenants) {
      if (query.name && tenant.name === query.name) return tenant;
      if (query.email && tenant.email === query.email) return tenant;
      if (query._id && tenant._id === query._id) return tenant;
    }
    return null;
  },

  // User operations
  saveUser: (userData) => {
    const id = generateId();
    const user = {
      _id: id,
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    mockDB.users.set(id, user);
    return user;
  },

  findUser: (query) => {
    for (let [id, user] of mockDB.users) {
      if (query.email && user.email === query.email) return user;
      if (query._id && user._id === query._id) return user;
      if (query.tenantId && user.tenantId === query.tenantId) return user;
    }
    return null;
  },

  findUserWithPassword: (email) => {
    for (let [id, user] of mockDB.users) {
      if (user.email === email) {
        return user; // Include password in mock
      }
    }
    return null;
  },

  getAllUsers: (tenantId) => {
    const users = [];
    for (let [id, user] of mockDB.users) {
      if (user.tenantId === tenantId) {
        users.push(user);
      }
    }
    return users;
  },

  // Product operations
  saveProduct: (productData) => {
    const id = generateId();
    const product = {
      _id: id,
      ...productData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    mockDB.products.set(id, product);
    return product;
  },

  getProductById: (id, tenantId) => {
    const product = mockDB.products.get(id);
    if (product && product.tenantId === tenantId) {
      return product;
    }
    return null;
  },

  getAllProducts: (tenantId) => {
    const products = [];
    for (let [id, product] of mockDB.products) {
      if (product.tenantId === tenantId) {
        products.push(product);
      }
    }
    return products;
  },

  updateProduct: (id, tenantId, updateData) => {
    const product = mockDB.products.get(id);
    if (!product || product.tenantId !== tenantId) {
      return null;
    }
    const updated = { ...product, ...updateData, updatedAt: new Date() };
    mockDB.products.set(id, updated);
    return updated;
  },

  deleteProduct: (id, tenantId) => {
    const product = mockDB.products.get(id);
    if (product && product.tenantId === tenantId) {
      mockDB.products.delete(id);
      return true;
    }
    return false;
  },

  addProductVariant: (productId, tenantId, variantData) => {
    const product = mockDB.products.get(productId);
    if (!product || product.tenantId !== tenantId) {
      return null;
    }
    const variantId = generateId();
    product.variants.push({
      variantId,
      ...variantData,
      createdAt: new Date()
    });
    product.totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
    mockDB.products.set(productId, product);
    return product;
  },

  // Order operations
  saveOrder: (orderData) => {
    const id = generateId();
    const order = {
      _id: id,
      ...orderData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    mockDB.orders.set(id, order);
    return order;
  },

  getAllOrders: (tenantId, status) => {
    const orders = [];
    for (let [id, order] of mockDB.orders) {
      if (order.tenantId === tenantId) {
        if (!status || order.status === status) {
          orders.push(order);
        }
      }
    }
    return orders;
  },

  updateOrderStatus: (id, tenantId, status) => {
    const order = mockDB.orders.get(id);
    if (!order || order.tenantId !== tenantId) {
      return null;
    }
    order.status = status;
    order.updatedAt = new Date();
    mockDB.orders.set(id, order);
    return order;
  },

  // Stock movements
  addStockMovement: (movementData) => {
    const id = generateId();
    const movement = {
      _id: id,
      ...movementData,
      timestamp: new Date()
    };
    mockDB.stockMovements.set(id, movement);
    return movement;
  },

  getStockMovements: (tenantId, productId) => {
    const movements = [];
    for (let [id, movement] of mockDB.stockMovements) {
      if (movement.tenantId === tenantId) {
        if (!productId || movement.productId === productId) {
          movements.push(movement);
        }
      }
    }
    return movements.sort((a, b) => b.timestamp - a.timestamp);
  },

  // Clear for testing
  clear: () => {
    mockDB.tenants.clear();
    mockDB.users.clear();
    mockDB.products.clear();
    mockDB.orders.clear();
    mockDB.stockMovements.clear();
  },

  // Seed with sample data
  seedSampleData: (tenantId) => {
    // Sample products
    const products = [
      {
        name: 'Laptop Pro',
        description: 'High-performance laptop for professionals',
        basePrice: 1299.99,
        baseCost: 800,
        category: 'Electronics',
        reorderLevel: 5,
        totalStock: 15,
        variants: [
          { variantId: 'LP-256GB', sku: 'LAPTOP-256', attributes: { storage: '256GB', ram: '8GB' }, price: 1299.99, cost: 800, stock: 5 },
          { variantId: 'LP-512GB', sku: 'LAPTOP-512', attributes: { storage: '512GB', ram: '16GB' }, price: 1599.99, cost: 950, stock: 10 }
        ]
      },
      {
        name: 'Wireless Mouse',
        description: 'Ergonomic wireless mouse with USB receiver',
        basePrice: 29.99,
        baseCost: 12,
        category: 'Accessories',
        reorderLevel: 20,
        totalStock: 150,
        variants: [
          { variantId: 'WM-Black', sku: 'MOUSE-BLACK', attributes: { color: 'Black' }, price: 29.99, cost: 12, stock: 50 },
          { variantId: 'WM-White', sku: 'MOUSE-WHITE', attributes: { color: 'White' }, price: 29.99, cost: 12, stock: 100 }
        ]
      },
      {
        name: 'USB-C Cable',
        description: '6ft USB-C charging cable',
        basePrice: 12.99,
        baseCost: 3,
        category: 'Cables',
        reorderLevel: 50,
        totalStock: 500,
        variants: [
          { variantId: 'UC-6FT', sku: 'CABLE-6FT', attributes: { length: '6ft' }, price: 12.99, cost: 3, stock: 250 },
          { variantId: 'UC-10FT', sku: 'CABLE-10FT', attributes: { length: '10ft' }, price: 14.99, cost: 4, stock: 250 }
        ]
      },
      {
        name: 'Mechanical Keyboard',
        description: 'RGB backlit mechanical keyboard',
        basePrice: 149.99,
        baseCost: 70,
        category: 'Peripherals',
        reorderLevel: 3,
        totalStock: 8,
        variants: [
          { variantId: 'MK-Brown', sku: 'KB-BROWN', attributes: { switch: 'Brown' }, price: 149.99, cost: 70, stock: 4 },
          { variantId: 'MK-Blue', sku: 'KB-BLUE', attributes: { switch: 'Blue' }, price: 149.99, cost: 70, stock: 4 }
        ]
      },
      {
        name: '4K Monitor',
        description: '27 inch 4K UHD monitor',
        basePrice: 499.99,
        baseCost: 300,
        category: 'Displays',
        reorderLevel: 2,
        totalStock: 7,
        variants: [
          { variantId: '4KM-60', sku: 'MON-60HZ', attributes: { refresh: '60Hz' }, price: 499.99, cost: 300, stock: 7 }
        ]
      }
    ];

    // Create products with tenantId
    const productIds = [];
    products.forEach(p => {
      const product = mockDB.saveProduct({
        ...p,
        tenantId,
        status: 'active'
      });
      productIds.push(product._id);
    });

    // Sample orders
    const orders = [
      {
        orderNumber: 'ORD-001',
        customerId: 'CUST-001',
        items: [
          { productId: productIds[0], variantId: 'LP-256GB', quantity: 1, unitPrice: 1299.99, total: 1299.99 }
        ],
        totalAmount: 1299.99,
        status: 'received',
        paymentStatus: 'paid'
      },
      {
        orderNumber: 'ORD-002',
        customerId: 'CUST-002',
        items: [
          { productId: productIds[1], variantId: 'WM-Black', quantity: 2, unitPrice: 29.99, total: 59.98 },
          { productId: productIds[2], variantId: 'UC-6FT', quantity: 3, unitPrice: 12.99, total: 38.97 }
        ],
        totalAmount: 98.95,
        status: 'confirmed',
        paymentStatus: 'paid'
      },
      {
        orderNumber: 'ORD-003',
        customerId: 'CUST-003',
        items: [
          { productId: productIds[3], variantId: 'MK-Brown', quantity: 1, unitPrice: 149.99, total: 149.99 }
        ],
        totalAmount: 149.99,
        status: 'sent',
        paymentStatus: 'pending'
      },
      {
        orderNumber: 'ORD-004',
        customerId: 'CUST-004',
        items: [
          { productId: productIds[4], variantId: '4KM-60', quantity: 1, unitPrice: 499.99, total: 499.99 }
        ],
        totalAmount: 499.99,
        status: 'draft',
        paymentStatus: 'pending'
      }
    ];

    // Create orders with tenantId
    orders.forEach(o => {
      mockDB.saveOrder({
        ...o,
        tenantId,
        createdBy: 'SEED'
      });
    });
  }
};
