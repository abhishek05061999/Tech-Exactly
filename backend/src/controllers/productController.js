const mockDB = require('../utils/mockDB');

const getProducts = async (req, res) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const products = mockDB.getAllProducts(tenantId);
    res.json({ products });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch products', error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const tenantId = req.user?.tenantId;
    const { name, description, basePrice, baseCost, category } = req.body;

    if (!name || !basePrice) {
      return res.status(400).json({ message: 'Name and price required' });
    }

    const product = mockDB.saveProduct({
      tenantId,
      name,
      description,
      basePrice: parseFloat(basePrice),
      baseCost: baseCost ? parseFloat(baseCost) : 0,
      category,
      variants: [],
      status: 'active',
      totalStock: 0
    });

    res.status(201).json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create product', error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const tenantId = req.user?.tenantId;
    let updateData = { ...req.body };

    // Parse numeric fields
    if (updateData.basePrice) {
      updateData.basePrice = parseFloat(updateData.basePrice);
    }
    if (updateData.baseCost) {
      updateData.baseCost = parseFloat(updateData.baseCost);
    }

    const product = mockDB.updateProduct(id, tenantId, updateData);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update product', error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const tenantId = req.user?.tenantId;

    const success = mockDB.deleteProduct(id, tenantId);
    if (!success) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete product', error: error.message });
  }
};

const addVariant = async (req, res) => {
  try {
    const { productId } = req.params;
    const tenantId = req.user?.tenantId;
    const { sku, attributes, price, cost, stock } = req.body;

    const product = mockDB.addProductVariant(productId, tenantId, {
      sku,
      attributes,
      price: price || req.body.basePrice,
      cost: cost || req.body.baseCost,
      stock: stock || 0
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add variant', error: error.message });
  }
};

module.exports = {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  addVariant
};
