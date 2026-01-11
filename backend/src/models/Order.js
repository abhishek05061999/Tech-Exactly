const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  variantId: String,
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unitPrice: {
    type: Number,
    required: true
  },
  total: Number
});

const OrderSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    orderNumber: {
      type: String,
      unique: true,
      required: true
    },
    customerId: String,
    items: [OrderItemSchema],
    totalAmount: Number,
    status: {
      type: String,
      enum: ['draft', 'sent', 'confirmed', 'received', 'cancelled'],
      default: 'draft'
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending'
    },
    notes: String,
    createdBy: mongoose.Schema.Types.ObjectId,
    lastModifiedBy: mongoose.Schema.Types.ObjectId
  },
  { timestamps: true }
);

OrderSchema.index({ tenantId: 1, status: 1 });
OrderSchema.index({ tenantId: 1, createdAt: -1 });

module.exports = OrderSchema;
