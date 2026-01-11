const mockDB = require('../utils/mockDB');

const getOrders = async (req, res) => {
  try {
    const tenantId = req.user?.tenantId;
    const { status } = req.query;

    const orders = mockDB.getAllOrders(tenantId, status);
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch orders', error: error.message });
  }
};

const createOrder = async (req, res) => {
  try {
    const tenantId = req.user?.tenantId;
    const { items, customerId, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Order must have items' });
    }

    const orderNumber = `ORD-${Date.now()}`;
    let totalAmount = 0;

    items.forEach(item => {
      totalAmount += item.quantity * item.unitPrice;
    });

    const order = mockDB.saveOrder({
      tenantId,
      orderNumber,
      customerId,
      items,
      totalAmount,
      status: 'draft',
      paymentStatus: 'pending',
      notes,
      createdBy: req.user?.userId
    });

    res.status(201).json({ order });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create order', error: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const tenantId = req.user?.tenantId;
    const { status } = req.body;

    const validStatuses = ['draft', 'sent', 'confirmed', 'received', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = mockDB.updateOrderStatus(orderId, tenantId, status);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // If received, update stock
    if (status === 'received') {
      order.items.forEach(item => {
        mockDB.addStockMovement({
          tenantId,
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          type: 'sale',
          reference: 'order',
          referenceId: orderId,
          createdBy: req.user?.userId
        });
      });
    }

    res.json({ order });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update order', error: error.message });
  }
};

const updateOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const tenantId = req.user?.tenantId;
    const { items, customerId, notes, paymentStatus } = req.body;

    // Get current order
    let order = null;
    for (let [id, o] of mockDB.orders) {
      if (o._id === orderId && o.tenantId === tenantId) {
        order = o;
        break;
      }
    }

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Only allow updates if draft
    if (order.status !== 'draft') {
      return res.status(400).json({ message: 'Can only edit draft orders' });
    }

    // Update items
    if (items) {
      order.items = items;
      order.totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    }

    if (customerId) order.customerId = customerId;
    if (notes) order.notes = notes;
    if (paymentStatus) order.paymentStatus = paymentStatus;

    order.updatedAt = new Date();
    mockDB.orders.set(order._id, order);

    res.json({ order });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update order', error: error.message });
  }
};

module.exports = {
  getOrders,
  createOrder,
  updateOrder,
  updateOrderStatus
};
