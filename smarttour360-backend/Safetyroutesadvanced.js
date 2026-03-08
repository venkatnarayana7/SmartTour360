const express = require('express');
const router = express.Router();
const { checkSafety } = require('./safetyController');
const { checkSafetyAdvanced } = require('./safetyControllerAdvanced');

// Basic safety check (original endpoint)
router.get('/check', checkSafety);

// Advanced safety check with ALL features
router.get('/check-advanced', checkSafetyAdvanced);

module.exports = router;