const mongoose = require('mongoose');

const TenantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide tenant name'],
      trim: true,
      maxlength: [100, 'Tenant name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Please provide email'],
      unique: true,
      lowercase: true
    },
    businessType: {
      type: String,
      enum: ['retail', 'wholesale', 'manufacturing', 'distribution'],
      required: true
    },
    status: {
      type: String,
      enum: ['active', 'suspended', 'inactive'],
      default: 'active'
    },
    subscription: {
      plan: {
        type: String,
        enum: ['free', 'starter', 'pro', 'enterprise'],
        default: 'free'
      },
      active: Boolean,
      startDate: Date,
      renewalDate: Date
    },
    settings: {
      currency: { type: String, default: 'USD' },
      timezone: { type: String, default: 'UTC' },
      lowStockThreshold: { type: Number, default: 10 }
    }
  },
  { timestamps: true }
);

module.exports = TenantSchema;
