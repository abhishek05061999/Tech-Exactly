const mockDB = require('../utils/mockDB');

const getStockMovements = async (req, res) => {
  try {
    const tenantId = req.user?.tenantId;
    const { productId } = req.query;

    const movements = mockDB.getStockMovements(tenantId, productId);
    res.json({ movements });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stock movements', error: error.message });
  }
};

const adjustStock = async (req, res) => {
  try {
    const tenantId = req.user?.tenantId;
    const { productId, variantId, quantity, type, notes } = req.body;

    if (!productId || !quantity || !type) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const movement = mockDB.addStockMovement({
      tenantId,
      productId,
      variantId,
      quantity,
      type,
      notes,
      createdBy: req.user?.userId
    });

    // Update product stock
    const product = mockDB.getProductById(productId, tenantId);
    if (product) {
      if (variantId) {
        const variant = product.variants.find(v => v.variantId === variantId);
        if (variant) {
          variant.stock += type === 'purchase' || type === 'adjustment' ? quantity : -quantity;
        }
      }
      product.totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
      mockDB.updateProduct(productId, tenantId, product);
    }

    res.json({ movement });
  } catch (error) {
    res.status(500).json({ message: 'Failed to adjust stock', error: error.message });
  }
};

module.exports = {
  getStockMovements,
  adjustStock
};
