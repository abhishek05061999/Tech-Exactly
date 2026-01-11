const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    firstName: {
      type: String,
      required: [true, 'Please provide first name']
    },
    lastName: {
      type: String,
      required: [true, 'Please provide last name']
    },
    email: {
      type: String,
      required: [true, 'Please provide email'],
      lowercase: true
    },
    password: {
      type: String,
      required: [true, 'Please provide password'],
      minlength: 6,
      select: false
    },
    role: {
      type: String,
      enum: ['owner', 'manager', 'staff'],
      default: 'staff'
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    },
    lastLogin: Date,
    permissions: [String]
  },
  { timestamps: true }
);

// Compound index for tenant-email uniqueness
UserSchema.index({ tenantId: 1, email: 1 }, { unique: true });

module.exports = UserSchema;
