const mockDB = require('../utils/mockDB');

const getDashboard = async (req, res) => {
  try {
    const tenantId = req.user?.tenantId;

    const products = mockDB.getAllProducts(tenantId);
    const orders = mockDB.getAllOrders(tenantId);

    // Calculate metrics
    const inventoryValue = products.reduce((sum, p) => {
      return sum + (p.totalStock * p.basePrice);
    }, 0);

    const lowStockItems = products.filter(p => p.totalStock <= p.reorderLevel).length;

    const topSellers = products
      .sort((a, b) => (b.totalStock || 0) - (a.totalStock || 0))
      .slice(0, 5)
      .map(p => ({ id: p._id, name: p.name, stock: p.totalStock }));

    res.json({
      inventoryValue,
      lowStockCount: lowStockItems,
      productCount: products.length,
      orderCount: orders.length,
      topSellers,
      recentOrders: orders.slice(-5)
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch dashboard', error: error.message });
  }
};

module.exports = {
  getDashboard
};
