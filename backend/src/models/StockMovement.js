const mongoose = require('mongoose');

const StockMovementSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    variantId: String,
    quantity: {
      type: Number,
      required: true
    },
    type: {
      type: String,
      enum: ['purchase', 'sale', 'adjustment', 'return', 'damage'],
      required: true
    },
    reference: {
      type: String,
      enum: ['order', 'purchase_order', 'adjustment', 'return'],
      required: true
    },
    referenceId: mongoose.Schema.Types.ObjectId,
    notes: String,
    createdBy: mongoose.Schema.Types.ObjectId,
    timestamp: { type: Date, default: Date.now }
  },
  { timestamps: false }
);

// Index for historical queries
StockMovementSchema.index({ tenantId: 1, productId: 1 });
StockMovementSchema.index({ tenantId: 1, timestamp: -1 });

module.exports = StockMovementSchema;
