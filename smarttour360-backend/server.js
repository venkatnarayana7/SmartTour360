const express = require('express');
const cors = require('cors');
const safetyRoutes = require('./src/modules/safety/safetyRoutes');
const adminRoutes = require('./src/modules/admin/adminRoutes');

const app = express();

// Enable CORS for your specific frontend origin
app.use(cors({
    origin: 'http://127.0.0.1:5500'
}));

app.use(express.json());

// Connect the routes
app.use('/api/safety', safetyRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'SmartTour360 Backend',
        version: '2.0.0',
        timestamp: new Date().toISOString()
    });
});

// Root endpoint with API documentation
app.get('/', (req, res) => {
    res.json({
        service: 'SmartTour360 - Ethical AI Tourism Ecosystem',
        version: '2.0.0',
        endpoints: {
            safety: {
                check: '/api/safety/check?lat={lat}&lon={lon}&transport={transport}&date={date}',
                description: 'Get comprehensive safety analysis with AI-powered risk assessment'
            },
            admin: {
                blockchain_audit: '/api/admin/blockchain/audit',
                recent_decisions: '/api/admin/blockchain/recent?limit={n}',
                analytics: '/api/admin/analytics',
                verify_blockchain: '/api/admin/blockchain/verify',
                description: 'Admin dashboard for blockchain audit trail and system analytics'
            }
        },
        features: [
            'Real-time safety analysis (Weather, Crime, AQI)',
            'Historical incident tracking and trend analysis',
            'Dynamic pricing intelligence',
            'Sustainability scoring',
            'Explainable AI (XAI) recommendations',
            'Blockchain-verified audit trail',
            'Ethical decision-making framework'
        ],
        based_on: 'Research Paper: SmartTour360 - Ethical AI-Based Smart Tourism Ecosystem'
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log('\n' + '='.repeat(70));
    console.log('🚀 SmartTour360 Backend Server Started');
    console.log('='.repeat(70));
    console.log(`📡 Server listening on: http://localhost:${PORT}`);
    console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📊 Admin dashboard: http://localhost:${PORT}/api/admin/analytics`);
    console.log('='.repeat(70) + '\n');
});