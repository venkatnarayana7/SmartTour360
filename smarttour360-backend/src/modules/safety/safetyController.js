const { getAlertsByLocation } = require('../../services/weatherService');
const { getLiveAQI } = require('../../services/airQualityService');
const { getLocalCrimeRate } = require('../../services/crimeService');
const { calculateSafetyFlag } = require('../../utils/flagLogic');
const { calculateSustainabilityScore } = require('../../utils/sustainabilityLogic');
const { smartTourLedger } = require('../../utils/blockchainLogic');
const { getHistoricalIncidents } = require('../../services/historicalIncidentService');
const { getPricingIntelligence } = require('../../services/pricingService');

/**
 * SmartTour360 Enhanced Safety Check Endpoint
 * Integrates: Weather, Crime, AQI, Historical Incidents, Pricing, Sustainability
 * Based on Research Paper: Full ethical AI tourism ecosystem
 */
const checkSafety = async (req, res) => {
    const { lat, lon, transport = 'bus', date = null } = req.query;
    
    try {
        console.log('\n' + '='.repeat(70));
        console.log('🚀 SmartTour360 Safety Analysis Started');
        console.log('='.repeat(70));
        console.log('📍 Location:', `${lat}, ${lon}`);
        console.log('🚗 Transport:', transport);
        console.log('📅 Date:', date || 'today');
        console.log('='.repeat(70) + '\n');
        
        // 1. Layer 2: Real-time API Integration (Parallel Data Fetching)
        const [weather, aqi, crimeData, historicalData] = await Promise.all([
            getAlertsByLocation(lat, lon),
            getLiveAQI(lat, lon),
            getLocalCrimeRate(lat, lon),
            getHistoricalIncidents(parseFloat(lat), parseFloat(lon), { months: 12 })
        ]);
        
        console.log('✅ Real-time Data Retrieved:');
        console.log('  - Weather Code:', weather.weatherCode, `(${weather.safetyStatus})`);
        console.log('  - Temperature:', weather.currentTemp + '°C');
        console.log('  - Air Quality Index:', aqi);
        console.log('  - Crime Incidents:', crimeData.actualIncidents);
        console.log('  - Historical Incidents:', historicalData.stats.total);
        console.log('  - Historical Trend:', historicalData.stats.trend);
        console.log('');
        
        // 2. Sustainability Indexing
        const eco = calculateSustainabilityScore(transport, aqi);
        console.log('🌱 Sustainability Score:', eco.score + '%', `(${eco.level})`);
        console.log('');
        
        // 3. Layer 1: Enhanced Ethical AI Analysis (with Historical Data)
        const ai = calculateSafetyFlag(
            weather.weatherCode,
            weather.currentTemp,
            eco.score,
            crimeData,
            historicalData
        );
        
        console.log('🚦 Safety Flag Decision:');
        console.log('  - Flag:', ai.flag);
        console.log('  - Status:', ai.status);
        console.log('  - Overall Risk Score:', ai.riskScore);
        console.log('  - Risk Breakdown:');
        console.log('    * Weather Risk:', ai.breakdown.situationalRisk);
        console.log('    * Crime Risk:', ai.breakdown.structuralRisk);
        console.log('    * Historical Risk:', ai.breakdown.historicalRisk);
        console.log('    * Eco Risk:', ai.breakdown.ecoRisk);
        console.log('');
        
        // 4. Dynamic Pricing Intelligence
        const pricing = getPricingIntelligence(
            `${lat},${lon}`,
            'destination',
            transport,
            date
        );
        
        console.log('💰 Pricing Analysis:');
        console.log('  - Current Price:', '$' + pricing.current_price);
        console.log('  - Fairness Level:', pricing.fairness.level);
        console.log('  - Price Deviation:', pricing.price_deviation + '%');
        if (pricing.alert) {
            console.log('  - Alert:', pricing.alert.message);
        }
        console.log('');
        
        // 5. Layer 3: SILENT Blockchain Verification (Backend Only)
        const blockchainRecord = smartTourLedger.addRecord({
            flag: ai.flag,
            risk_index: ai.riskScore,
            eco_score: eco.score,
            incidents_count: crimeData.actualIncidents || 0,
            historical_incidents: historicalData.stats.total,
            historical_trend: historicalData.stats.trend,
            pricing_fairness: pricing.fairness.score,
            timestamp: Date.now(),
            location: { lat: parseFloat(lat), lon: parseFloat(lon) },
            transport,
            date
        });
        
        const blockchainHash = smartTourLedger.getLatestHash();
        console.log('🔐 Blockchain Record Added (Silent - Backend Only)');
        console.log('  - Hash:', blockchainHash.substring(0, 16) + '...');
        console.log('');
        
        console.log('='.repeat(70));
        console.log('✅ Analysis Complete - Sending Response to Client');
        console.log('='.repeat(70) + '\n');
        
        // 6. Clean API Response (User-Facing Data Only)
        res.json({
            success: true,
            
            // Primary Safety Information
            safety: {
                flag: ai.flag,
                status: ai.status,
                risk_score: ai.riskScore,
                explanation: ai.explanation,
                recommendations: ai.recommendations
            },
            
            // Detailed Risk Breakdown (Transparency)
            risk_analysis: {
                overall_risk: ai.riskScore,
                weather_risk: ai.breakdown.situationalRisk,
                crime_risk: ai.breakdown.structuralRisk,
                historical_risk: ai.breakdown.historicalRisk,
                environmental_risk: ai.breakdown.ecoRisk,
                factors: ai.factors
            },
            
            // Sustainability Metrics
            sustainability: {
                score: eco.score,
                level: eco.level,
                impact: eco.metrics,
                message: eco.score >= 80 ? 'Excellent eco-friendly choice!' : 
                        eco.score >= 60 ? 'Moderate environmental impact' :
                        'Consider greener alternatives'
            },
            
            // Historical Context
            historical: {
                total_incidents: historicalData.stats.total,
                recent_incidents: historicalData.stats.recent,
                risk_score: historicalData.stats.riskScore,
                trend: historicalData.stats.trend,
                message: historicalData.stats.message
            },
            
            // Pricing Intelligence
            pricing: {
                current_price: pricing.current_price,
                currency: pricing.currency,
                fairness_level: pricing.fairness.level,
                fairness_score: pricing.fairness.score,
                deviation: pricing.price_deviation,
                alert: pricing.alert,
                recommendations: pricing.recommendations
            },
            
            // Metadata
            metadata: {
                location: { lat: parseFloat(lat), lon: parseFloat(lon) },
                transport,
                query_time: new Date().toISOString(),
                data_sources: {
                    weather: 'Open-Meteo Global API',
                    air_quality: 'OpenAQ',
                    crime: 'UK Police Data API',
                    historical: 'Internal Incident Database'
                }
            }
        });
        
    } catch (error) {
        console.error('❌ Safety Check Error:', error);
        console.error('Stack:', error.stack);
        
        res.status(500).json({
            success: false,
            error: {
                message: 'Failed to perform safety analysis',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            }
        });
    }
};

module.exports = { checkSafety };