const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const productController = require('../controllers/productController');
const stockController = require('../controllers/stockController');
const orderController = require('../controllers/orderController');
const analyticsController = require('../controllers/analyticsController');

// Products
router.get('/products', authMiddleware, productController.getProducts);
router.post('/products', authMiddleware, productController.createProduct);
router.put('/products/:id', authMiddleware, productController.updateProduct);
router.delete('/products/:id', authMiddleware, productController.deleteProduct);
router.post('/products/:productId/variants', authMiddleware, productController.addVariant);

// Stock
router.get('/stock/movements', authMiddleware, stockController.getStockMovements);
router.post('/stock/adjust', authMiddleware, stockController.adjustStock);

// Orders
router.get('/orders', authMiddleware, orderController.getOrders);
router.post('/orders', authMiddleware, orderController.createOrder);
router.put('/orders/:orderId', authMiddleware, orderController.updateOrder);
router.put('/orders/:orderId/status', authMiddleware, orderController.updateOrderStatus);

// Analytics
router.get('/analytics/dashboard', authMiddleware, analyticsController.getDashboard);

module.exports = router;
