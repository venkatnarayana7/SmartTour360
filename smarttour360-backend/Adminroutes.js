const express = require('express');
const router = express.Router();
const {
    getBlockchainAudit,
    getRecentDecisions,
    getAnalytics,
    verifyBlockchain
} = require('./adminController');

// Blockchain audit trail
router.get('/blockchain/audit', getBlockchainAudit);

// Recent safety decisions
router.get('/blockchain/recent', getRecentDecisions);

// System analytics
router.get('/analytics', getAnalytics);

// Verify blockchain integrity
router.get('/blockchain/verify', verifyBlockchain);

module.exports = router;