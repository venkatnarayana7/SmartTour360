const express = require('express');
const http = require('http');
const cors = require('cors');
const safetyRoutes = require('./src/modules/safety/safetyRoutes');
const adminRoutes = require('./src/modules/admin/adminRoutes');
const { connectDatabase } = require('./src/config/database');
const { connectRedis } = require('./src/config/redis');
const { initializeModel } = require('./src/services/mlService');
const { alertService } = require('./src/services/alertService');

const app = express();
const server = http.createServer(app);

// Enable CORS
app.use(cors({
    origin: ['http://127.0.0.1:5500', 'http://localhost:3000', 'http://localhost:5173'],
    credentials: true
}));

app.use(express.json());

// Banner
console.log('\n' + '='.repeat(80));
console.log('🚀 SmartTour360 - Advanced Ethical AI Tourism Ecosystem');
console.log('='.repeat(80));
console.log('📦 Version: 3.0.0 (Full Stack Implementation)');
console.log('📅 Starting:', new Date().toLocaleString());
console.log('='.repeat(80) + '\n');

// Initialize services
(async () => {
    try {
        console.log('🔧 Initializing Services...\n');
        
        // 1. Database Connection
        console.log('1️⃣  Connecting to MongoDB...');
        await connectDatabase();
        
        // 2. Redis Cache
        console.log('2️⃣  Connecting to Redis Cache...');
        await connectRedis();
        
        // 3. Machine Learning Model
        console.log('3️⃣  Loading ML Model...');
        await initializeModel();
        
        // 4. WebSocket Alert Service
        console.log('4️⃣  Initializing WebSocket Alert Service...');
        alertService.initialize(server);
        
        console.log('\n✅ All services initialized successfully!\n');
        console.log('='.repeat(80) + '\n');
    } catch (error) {
        console.error('⚠️  Service initialization warning:', error.message);
        console.log('⚠️  Some features may be unavailable (degraded mode)\n');
    }
})();

// API Routes
app.use('/api/safety', safetyRoutes);
app.use('/api/admin', adminRoutes);

// Health Check
app.get('/api/health', async (req, res) => {
    const redis = require('./src/config/redis');
    const { mongoose } = require('./src/config/database');
    const { getModelStats } = require('./src/services/mlService');
    
    const health = {
        status: 'healthy',
        service: 'SmartTour360 Backend',
        version: '3.0.0',
        timestamp: new Date().toISOString(),
        services: {
            mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
            redis: redis.isConnected() ? 'connected' : 'disconnected',
            ml_model: getModelStats().isLoaded ? 'loaded' : 'not loaded',
            websocket: alertService.wss ? 'active' : 'inactive'
        },
        features: {
            historical_incidents: true,
            ml_prediction: getModelStats().isLoaded,
            smart_city_integration: true,
            dynamic_pricing: true,
            multi_language: true,
            real_time_alerts: !!alertService.wss,
            blockchain_audit: true,
            redis_caching: redis.isConnected()
        }
    };
    
    res.json(health);
});

// Languages endpoint
app.get('/api/languages', (req, res) => {
    const { getSupportedLanguages } = require('./src/services/i18nService');
    res.json({
        success: true,
        languages: getSupportedLanguages()
    });
});

// WebSocket Stats
app.get('/api/alerts/stats', (req, res) => {
    res.json({
        success: true,
        stats: alertService.getStats()
    });
});

// Root endpoint with comprehensive API documentation
app.get('/', (req, res) => {
    res.json({
        service: 'SmartTour360 - Advanced Ethical AI Tourism Ecosystem',
        version: '3.0.0',
        tagline: 'AI-Powered Safety, Sustainability, and Smart Travel',
        based_on: 'Research Paper: SmartTour360 - Ethical AI-Based Smart Tourism Ecosystem',
        
        endpoints: {
            safety: {
                basic_check: {
                    url: '/api/safety/check',
                    params: 'lat, lon, transport, date (optional)',
                    description: 'Basic safety analysis with all features',
                    example: '/api/safety/check?lat=51.49&lon=-0.12&transport=flight'
                },
                advanced_check: {
                    url: '/api/safety/check-advanced',
                    params: 'lat, lon, transport, date (optional), userId (optional), lang (optional)',
                    description: 'Advanced analysis with ML, Smart City, and Real-time Alerts',
                    example: '/api/safety/check-advanced?lat=51.49&lon=-0.12&transport=train&userId=user123&lang=es'
                }
            },
            
            admin: {
                blockchain_audit: '/api/admin/blockchain/audit',
                recent_decisions: '/api/admin/blockchain/recent?limit=10',
                analytics: '/api/admin/analytics',
                verify_blockchain: '/api/admin/blockchain/verify'
            },
            
            system: {
                health: '/api/health',
                languages: '/api/languages',
                alert_stats: '/api/alerts/stats'
            },
            
            websocket: {
                url: 'ws://localhost:5000/ws/alerts',
                description: 'Real-time alert notifications',
                commands: {
                    subscribe: '{"action":"subscribe","userId":"user123","alertTypes":["safety_change","price_drop"]}',
                    unsubscribe: '{"action":"unsubscribe","userId":"user123"}',
                    history: '{"action":"get_history","userId":"user123"}'
                }
            }
        },
        
        features: [
            '✅ Real-time Multi-Source Safety Analysis (Weather, Crime, AQI)',
            '✅ Historical Incident Database with Trend Analysis (MongoDB)',
            '✅ Machine Learning Risk Prediction (TensorFlow.js)',
            '✅ Smart City IoT Integration (Crowd, Traffic, Environment)',
            '✅ Dynamic Pricing Intelligence with Fairness Detection',
            '✅ Multi-language Support (8 languages)',
            '✅ High-Performance Redis Caching',
            '✅ Real-time WebSocket Alerts',
            '✅ Blockchain-Verified Audit Trail',
            '✅ Explainable AI (XAI) Recommendations',
            '✅ Sustainability Scoring & SDG Alignment',
            '✅ Ethical Decision Framework'
        ],
        
        supported_languages: [
            'English (en)', 'Spanish (es)', 'French (fr)', 'German (de)',
            'Chinese (zh)', 'Japanese (ja)', 'Hindi (hi)', 'Arabic (ar)'
        ],
        
        tech_stack: {
            backend: 'Node.js + Express',
            database: 'MongoDB (with Mongoose)',
            cache: 'Redis',
            ml: 'TensorFlow.js',
            websocket: 'ws',
            blockchain: 'Custom SHA256-based Ledger'
        }
    });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        available_endpoints: '/',
        documentation: 'Visit / for API documentation'
    });
});

// Error Handler
app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log('\n' + '='.repeat(80));
    console.log('✅ SmartTour360 Server Ready!');
    console.log('='.repeat(80));
    console.log(`📡 HTTP Server: http://localhost:${PORT}`);
    console.log(`🔌 WebSocket: ws://localhost:${PORT}/ws/alerts`);
    console.log(`🏥 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`📖 API Docs: http://localhost:${PORT}/`);
    console.log(`📊 Admin Panel: http://localhost:${PORT}/api/admin/analytics`);
    console.log('='.repeat(80));
    console.log('🎯 Ready to serve ethical AI-powered tourism recommendations!');
    console.log('='.repeat(80) + '\n');
});

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('\n🛑 SIGTERM received, shutting down gracefully...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});