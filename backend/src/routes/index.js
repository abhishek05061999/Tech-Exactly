const express = require('express');
const router = express.Router();

// API routes
router.use('/', require('./api'));

// Placeholder
router.get('/', (req, res) => {
  res.json({ message: 'API running' });
});

module.exports = router;
