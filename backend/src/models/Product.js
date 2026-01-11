const mongoose = require('mongoose');

const VariantSchema = new mongoose.Schema({
  variantId: String,
  sku: { type: String, unique: true, sparse: true },
  attributes: mongoose.Schema.Types.Mixed,
  stock: { type: Number, default: 0, min: 0 },
  price: Number,
  cost: Number,
  createdAt: { type: Date, default: Date.now }
});

const ProductSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    name: {
      type: String,
      required: [true, 'Please provide product name'],
      trim: true
    },
    description: String,
    category: String,
    basePrice: {
      type: Number,
      required: [true, 'Please provide price']
    },
    baseCost: Number,
    variants: [VariantSchema],
    images: [String],
    status: {
      type: String,
      enum: ['active', 'inactive', 'discontinued'],
      default: 'active'
    },
    supplier: mongoose.Schema.Types.ObjectId,
    reorderLevel: { type: Number, default: 10 },
    totalStock: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

// Index for tenant-based queries
ProductSchema.index({ tenantId: 1, name: 1 });
ProductSchema.index({ tenantId: 1, status: 1 });

module.exports = ProductSchema;
