const express = require('express');
const mockDB = require('../utils/mockDB');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// POST /seed - Populate sample data for current tenant
router.post('/seed', authMiddleware, (req, res) => {
  try {
    const { tenantId } = req.user;
    mockDB.seedSampleData(tenantId);
    res.json({ message: 'Sample data created successfully' });
  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({ message: 'Seeding failed', error: error.message });
  }
});

module.exports = router;
