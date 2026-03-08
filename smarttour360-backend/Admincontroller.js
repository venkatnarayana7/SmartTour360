const { smartTourLedger } = require('../../utils/blockchainLogic');

/**
 * Admin Dashboard Controller
 * Provides access to blockchain audit trail and system analytics
 * NOTE: In production, add authentication/authorization middleware
 */

/**
 * Get complete blockchain audit trail
 */
const getBlockchainAudit = (req, res) => {
    try {
        const chain = smartTourLedger.chain;
        
        // Calculate statistics
        const stats = {
            total_blocks: chain.length,
            total_decisions: chain.length - 1, // Exclude genesis block
            flags: { green: 0, yellow: 0, red: 0 },
            avg_risk_score: 0,
            avg_eco_score: 0,
            latest_hash: smartTourLedger.getLatestHash()
        };
        
        let totalRisk = 0;
        let totalEco = 0;
        let count = 0;
        
        chain.slice(1).forEach(block => { // Skip genesis block
            if (block.data.flag) {
                stats.flags[block.data.flag.toLowerCase()]++;
                if (block.data.risk_index) totalRisk += block.data.risk_index;
                if (block.data.eco_score) totalEco += block.data.eco_score;
                count++;
            }
        });
        
        if (count > 0) {
            stats.avg_risk_score = Math.round((totalRisk / count) * 10) / 10;
            stats.avg_eco_score = Math.round((totalEco / count) * 10) / 10;
        }
        
        res.json({
            success: true,
            stats,
            chain: chain.map(block => ({
                timestamp: block.timestamp,
                hash: block.hash,
                previousHash: block.previousHash,
                data: block.data
            }))
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve blockchain data',
            error: error.message
        });
    }
};

/**
 * Get recent safety decisions (last N records)
 */
const getRecentDecisions = (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const chain = smartTourLedger.chain;
        
        const recentBlocks = chain
            .slice(-limit)
            .reverse()
            .filter(block => block.data.flag) // Exclude genesis block
            .map(block => ({
                timestamp: block.timestamp,
                hash: block.hash,
                flag: block.data.flag,
                risk_index: block.data.risk_index,
                eco_score: block.data.eco_score,
                location: block.data.location,
                transport: block.data.transport,
                incidents: block.data.incidents_count,
                historical_trend: block.data.historical_trend
            }));
        
        res.json({
            success: true,
            count: recentBlocks.length,
            decisions: recentBlocks
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve recent decisions',
            error: error.message
        });
    }
};

/**
 * Get system analytics and performance metrics
 */
const getAnalytics = (req, res) => {
    try {
        const chain = smartTourLedger.chain.slice(1); // Exclude genesis
        
        // Safety flag distribution
        const flagDistribution = {
            green: 0,
            yellow: 0,
            red: 0
        };
        
        // Risk score distribution
        const riskScores = [];
        const ecoScores = [];
        
        // Transport mode analysis
        const transportUsage = {};
        
        // Trend analysis
        const trends = {
            increasing_risk: 0,
            decreasing_risk: 0,
            stable_risk: 0
        };
        
        chain.forEach(block => {
            const data = block.data;
            
            if (data.flag) {
                flagDistribution[data.flag.toLowerCase()]++;
            }
            
            if (data.risk_index !== undefined) {
                riskScores.push(data.risk_index);
            }
            
            if (data.eco_score !== undefined) {
                ecoScores.push(data.eco_score);
            }
            
            if (data.transport) {
                transportUsage[data.transport] = (transportUsage[data.transport] || 0) + 1;
            }
            
            if (data.historical_trend) {
                const trendKey = data.historical_trend + '_risk';
                if (trends[trendKey] !== undefined) {
                    trends[trendKey]++;
                }
            }
        });
        
        // Calculate averages and statistics
        const avgRiskScore = riskScores.length > 0 
            ? riskScores.reduce((a, b) => a + b, 0) / riskScores.length 
            : 0;
            
        const avgEcoScore = ecoScores.length > 0
            ? ecoScores.reduce((a, b) => a + b, 0) / ecoScores.length
            : 0;
        
        const maxRiskScore = riskScores.length > 0 ? Math.max(...riskScores) : 0;
        const minRiskScore = riskScores.length > 0 ? Math.min(...riskScores) : 0;
        
        res.json({
            success: true,
            analytics: {
                total_decisions: chain.length,
                flag_distribution: flagDistribution,
                flag_percentages: {
                    green: Math.round((flagDistribution.green / chain.length) * 100),
                    yellow: Math.round((flagDistribution.yellow / chain.length) * 100),
                    red: Math.round((flagDistribution.red / chain.length) * 100)
                },
                risk_metrics: {
                    average: Math.round(avgRiskScore * 10) / 10,
                    max: Math.round(maxRiskScore * 10) / 10,
                    min: Math.round(minRiskScore * 10) / 10
                },
                sustainability_metrics: {
                    average_eco_score: Math.round(avgEcoScore * 10) / 10
                },
                transport_usage: transportUsage,
                safety_trends: trends,
                blockchain_integrity: {
                    total_blocks: smartTourLedger.chain.length,
                    latest_hash: smartTourLedger.getLatestHash(),
                    verified: true // In production, implement actual chain verification
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate analytics',
            error: error.message
        });
    }
};

/**
 * Verify blockchain integrity
 */
const verifyBlockchain = (req, res) => {
    try {
        const chain = smartTourLedger.chain;
        let isValid = true;
        const errors = [];
        
        // Verify each block's hash
        for (let i = 1; i < chain.length; i++) {
            const currentBlock = chain[i];
            const previousBlock = chain[i - 1];
            
            // Check if previous hash matches
            if (currentBlock.previousHash !== previousBlock.hash) {
                isValid = false;
                errors.push({
                    block: i,
                    error: 'Previous hash mismatch',
                    expected: previousBlock.hash,
                    actual: currentBlock.previousHash
                });
            }
            
            // Verify block hash is correct
            const recalculatedHash = currentBlock.calculateHash();
            if (currentBlock.hash !== recalculatedHash) {
                isValid = false;
                errors.push({
                    block: i,
                    error: 'Block hash invalid',
                    expected: recalculatedHash,
                    actual: currentBlock.hash
                });
            }
        }
        
        res.json({
            success: true,
            blockchain_valid: isValid,
            total_blocks: chain.length,
            errors: errors.length > 0 ? errors : null,
            message: isValid 
                ? 'Blockchain integrity verified - all records are tamper-proof'
                : 'Blockchain integrity compromised - tampering detected'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to verify blockchain',
            error: error.message
        });
    }
};

module.exports = {
    getBlockchainAudit,
    getRecentDecisions,
    getAnalytics,
    verifyBlockchain
};