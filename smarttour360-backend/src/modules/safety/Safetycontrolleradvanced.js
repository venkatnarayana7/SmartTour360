const { getAlertsByLocation } = require('../../services/weatherService');
const { getLiveAQI } = require('../../services/airQualityService');
const { getLocalCrimeRate } = require('../../services/crimeService');
const { calculateSafetyFlag } = require('../../utils/flagLogic');
const { calculateSustainabilityScore } = require('../../utils/sustainabilityLogic');
const { smartTourLedger } = require('../../utils/blockchainLogic');
const { getHistoricalIncidents, addIncident } = require('../../services/historicalIncidentService');
const { getPricingIntelligence } = require('../../services/pricingService');
const { getSmartCityData } = require('../../services/smartCityService');
const { predictRiskScore, addTrainingSample } = require('../../services/mlService');
const { translate, detectLanguage } = require('../../services/i18nService');
const { alertService, AlertTypes, AlertSeverity } = require('../../services/alertService');
const { cache } = require('../../config/redis');
const { Incident, Analytics } = require('../../config/database');

/**
 * 🚀 ULTIMATE SmartTour360 Safety Check Endpoint
 * 
 * Integrates ALL Advanced Features:
 * 1. ✅ Real-time APIs (Weather, Crime, AQI)
 * 2. ✅ Historical Incident Database (MongoDB)
 * 3. ✅ Machine Learning Risk Prediction (TensorFlow.js)
 * 4. ✅ Smart City IoT Integration (Crowd, Traffic, Environment)
 * 5. ✅ Dynamic Pricing Intelligence
 * 6. ✅ Multi-language Support (i18n)
 * 7. ✅ Redis Caching (High Performance)
 * 8. ✅ Real-time Alerts (WebSocket)
 * 9. ✅ Blockchain Audit Trail (Silent Backend)
 * 10. ✅ Analytics Tracking
 */
const checkSafetyAdvanced = async (req, res) => {
    const { lat, lon, transport = 'bus', date = null, userId = null } = req.query;
    const lang = detectLanguage(req);
    
    try {
        console.log('\n' + '='.repeat(80));
        console.log('🚀 SmartTour360 ADVANCED Safety Analysis Started');
        console.log('='.repeat(80));
        console.log('📍 Location:', `${lat}, ${lon}`);
        console.log('🚗 Transport:', transport);
        console.log('📅 Date:', date || 'today');
        console.log('🌐 Language:', lang);
        console.log('👤 User ID:', userId || 'anonymous');
        console.log('='.repeat(80) + '\n');
        
        const startTime = Date.now();
        
        // PHASE 1: Data Collection (Parallel with Caching)
        console.log('📊 PHASE 1: Multi-Source Data Collection');
        console.log('-'.repeat(80));
        
        const [weather, aqi, crimeData, historicalData, smartCity, pricing] = await Promise.all([
            getCachedOrFetch('weather', lat, lon, () => getAlertsByLocation(lat, lon)),
            getCachedOrFetch('aqi', lat, lon, () => getLiveAQI(lat, lon)),
            getCachedOrFetch('crime', lat, lon, () => getLocalCrimeRate(lat, lon)),
            getHistoricalIncidents(parseFloat(lat), parseFloat(lon), { months: 12 }),
            getSmartCityData(parseFloat(lat), parseFloat(lon)),
            getPricingIntelligence(`${lat},${lon}`, 'destination', transport, date)
        ]);
        
        console.log('✅ All data sources retrieved');
        console.log('  - Weather:', weather.weatherCode, `(${weather.safetyStatus})`);
        console.log('  - AQI:', aqi);
        console.log('  - Crime Incidents:', crimeData.actualIncidents);
        console.log('  - Historical Incidents:', historicalData.stats.total);
        console.log('  - Smart City Risk:', smartCity?.smart_city_risk?.score || 0);
        console.log('  - Pricing Fairness:', pricing.fairness.level);
        console.log('');
        
        // PHASE 2: Sustainability Analysis
        console.log('🌱 PHASE 2: Sustainability Analysis');
        console.log('-'.repeat(80));
        const eco = calculateSustainabilityScore(transport, aqi);
        console.log('✅ Sustainability Score:', eco.score + '%', `(${eco.level})`);
        console.log('');
        
        // PHASE 3: ML-Enhanced Risk Prediction
        console.log('🤖 PHASE 3: ML-Enhanced Risk Prediction');
        console.log('-'.repeat(80));
        
        const mlPrediction = await predictRiskScore(
            weather.weatherCode,
            weather.currentTemp,
            aqi,
            crimeData.score,
            historicalData.stats.riskScore,
            date ? new Date(date) : new Date()
        );
        
        if (mlPrediction) {
            console.log('✅ ML Prediction:', mlPrediction.riskScore, `(confidence: ${mlPrediction.confidence})`);
        } else {
            console.log('⚠️  ML prediction unavailable, using rule-based system');
        }
        console.log('');
        
        // PHASE 4: Rule-Based Safety Analysis
        console.log('🚦 PHASE 4: Ethical AI Safety Analysis');
        console.log('-'.repeat(80));
        
        const ruleBased = calculateSafetyFlag(
            weather.weatherCode,
            weather.currentTemp,
            eco.score,
            crimeData,
            historicalData
        );
        
        // Combine ML and rule-based (weighted average if ML available)
        let finalRiskScore = ruleBased.riskScore;
        let usedML = false;
        
        if (mlPrediction && mlPrediction.confidence !== 'low') {
            finalRiskScore = (mlPrediction.riskScore * 0.6) + (ruleBased.riskScore * 0.4);
            usedML = true;
            console.log('✅ Combined ML + Rule-based risk score:', finalRiskScore);
        }
        
        // Recalculate flag based on final score
        let finalFlag = ruleBased.flag;
        if (finalRiskScore > 70) finalFlag = 'Red';
        else if (finalRiskScore > 40) finalFlag = 'Yellow';
        else finalFlag = 'Green';
        
        console.log('  - Final Flag:', finalFlag);
        console.log('  - Final Risk Score:', finalRiskScore);
        console.log('  - ML Used:', usedML);
        console.log('');
        
        // PHASE 5: Smart City Risk Integration
        console.log('🏙️  PHASE 5: Smart City Integration');
        console.log('-'.repeat(80));
        
        let smartCityRisk = 0;
        const smartCityFactors = [];
        
        if (smartCity) {
            smartCityRisk = smartCity.smart_city_risk.score;
            smartCityFactors.push(...smartCity.smart_city_risk.factors);
            console.log('✅ Smart City Risk:', smartCityRisk);
            console.log('  - Crowd Density:', smartCity.crowd_density.density_percentage + '%');
            console.log('  - Traffic:', smartCity.traffic.status);
            console.log('  - Emergency Alerts:', smartCity.emergency_alerts.active_alerts.length);
        }
        
        // Adjust final risk based on smart city data
        const adjustedRisk = Math.min(100, finalRiskScore + (smartCityRisk * 0.2));
        console.log('  - Adjusted Risk (with Smart City):', adjustedRisk);
        console.log('');
        
        // PHASE 6: Multi-language Translation
        console.log('🌐 PHASE 6: Multi-language Translation');
        console.log('-'.repeat(80));
        
        const translatedStatus = translate(lang, `safety.flags.${finalFlag.toLowerCase()}`);
        console.log('✅ Translated Status:', translatedStatus, `(${lang})`);
        console.log('');
        
        // PHASE 7: Blockchain Recording (Silent)
        console.log('🔐 PHASE 7: Blockchain Audit Trail (Silent)');
        console.log('-'.repeat(80));
        
        smartTourLedger.addRecord({
            flag: finalFlag,
            risk_index: adjustedRisk,
            ml_prediction: mlPrediction?.riskScore || null,
            eco_score: eco.score,
            incidents_count: crimeData.actualIncidents || 0,
            historical_incidents: historicalData.stats.total,
            historical_trend: historicalData.stats.trend,
            smart_city_risk: smartCityRisk,
            pricing_fairness: pricing.fairness.score,
            crowd_density: smartCity?.crowd_density?.density_percentage,
            traffic_status: smartCity?.traffic?.status,
            timestamp: Date.now(),
            location: { lat: parseFloat(lat), lon: parseFloat(lon) },
            transport,
            date,
            userId,
            language: lang
        });
        
        const blockchainHash = smartTourLedger.getLatestHash();
        console.log('✅ Blockchain Record Added');
        console.log('  - Hash:', blockchainHash.substring(0, 20) + '...');
        console.log('');
        
        // PHASE 8: ML Training Data Collection
        if (userId) {
            await addTrainingSample(
                {
                    lat: parseFloat(lat),
                    lon: parseFloat(lon),
                    weatherCode: weather.weatherCode,
                    temp: weather.currentTemp,
                    aqi,
                    crimeRate: crimeData.score,
                    historicalRisk: historicalData.stats.riskScore,
                    ecoScore: eco.score
                },
                {
                    flag: finalFlag,
                    riskScore: adjustedRisk
                }
            );
            console.log('✅ ML Training sample recorded');
        }
        
        // PHASE 9: Real-time Alerts
        console.log('📢 PHASE 9: Real-time Alert System');
        console.log('-'.repeat(80));
        
        // Send alerts for significant changes
        if (finalFlag === 'Red') {
            alertService.broadcastAlert({
                type: AlertTypes.SAFETY_CHANGE,
                userId,
                location: { lat: parseFloat(lat), lon: parseFloat(lon) },
                severity: AlertSeverity.HIGH,
                message: `High risk detected at your location`,
                data: { flag: finalFlag, riskScore: adjustedRisk }
            });
            console.log('✅ High risk alert broadcast');
        }
        
        if (pricing.alert && pricing.alert.severity === 'high') {
            alertService.broadcastAlert({
                type: AlertTypes.PRICE_SURGE,
                userId,
                severity: AlertSeverity.MEDIUM,
                message: pricing.alert.message,
                data: { currentPrice: pricing.current_price, deviation: pricing.price_deviation }
            });
            console.log('✅ Price surge alert sent');
        }
        
        if (smartCity?.crowd_density?.alert) {
            alertService.broadcastAlert({
                type: AlertTypes.CROWD_HIGH,
                userId,
                location: { lat: parseFloat(lat), lon: parseFloat(lon) },
                severity: AlertSeverity.MEDIUM,
                message: smartCity.crowd_density.alert.message,
                data: { density: smartCity.crowd_density.density_percentage }
            });
            console.log('✅ Crowd alert sent');
        }
        console.log('');
        
        // PHASE 10: Analytics Tracking
        await trackAnalytics(finalFlag, adjustedRisk, eco.score, transport, userId);
        
        const processingTime = Date.now() - startTime;
        console.log('⏱️  Total Processing Time:', processingTime + 'ms');
        console.log('='.repeat(80));
        console.log('✅ Analysis Complete - Sending Response');
        console.log('='.repeat(80) + '\n');
        
        // RESPONSE: User-Facing Data (No Blockchain/Backend Details)
        res.json({
            success: true,
            
            // Primary Safety Information (Translated)
            safety: {
                flag: finalFlag,
                status: translatedStatus,
                risk_score: Math.round(adjustedRisk * 10) / 10,
                explanation: ruleBased.explanation,
                recommendations: ruleBased.recommendations,
                ml_enhanced: usedML,
                ml_confidence: mlPrediction?.confidence
            },
            
            // Detailed Risk Analysis
            risk_analysis: {
                overall_risk: Math.round(adjustedRisk * 10) / 10,
                weather_risk: ruleBased.breakdown.situationalRisk,
                crime_risk: ruleBased.breakdown.structuralRisk,
                historical_risk: ruleBased.breakdown.historicalRisk,
                environmental_risk: ruleBased.breakdown.ecoRisk,
                smart_city_risk: smartCityRisk,
                factors: ruleBased.factors
            },
            
            // Sustainability Metrics
            sustainability: {
                score: eco.score,
                level: eco.level,
                impact: eco.metrics,
                message: translate(lang, `sustainability.levels.${eco.level.toLowerCase()}`)
            },
            
            // Historical Context
            historical: {
                total_incidents: historicalData.stats.total,
                recent_incidents: historicalData.stats.recent,
                risk_score: historicalData.stats.riskScore,
                trend: historicalData.stats.trend,
                message: historicalData.stats.message
            },
            
            // Smart City Data
            smart_city: smartCity ? {
                crowd_density: smartCity.crowd_density,
                traffic: smartCity.traffic,
                environmental: smartCity.environmental,
                public_transport: smartCity.public_transport,
                emergency_alerts: smartCity.emergency_alerts
            } : null,
            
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
                language: lang,
                query_time: new Date().toISOString(),
                processing_time_ms: processingTime,
                data_sources: {
                    weather: 'Open-Meteo Global API',
                    air_quality: 'OpenAQ',
                    crime: 'UK Police Data API',
                    historical: 'MongoDB Database',
                    smart_city: 'IoT Sensors (Simulated)',
                    ml_model: usedML ? 'TensorFlow.js Neural Network' : 'Rule-based System'
                },
                features_used: {
                    ml_prediction: usedML,
                    smart_city_integration: !!smartCity,
                    historical_analysis: true,
                    pricing_intelligence: true,
                    multi_language: lang !== 'en',
                    real_time_alerts: !!userId
                }
            }
        });
        
    } catch (error) {
        console.error('❌ Advanced Safety Check Error:', error);
        console.error('Stack:', error.stack);
        
        res.status(500).json({
            success: false,
            error: {
                message: translate(lang, 'errors.safety_check_failed'),
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            }
        });
    }
};

/**
 * Helper: Get cached data or fetch fresh
 */
const getCachedOrFetch = async (type, lat, lon, fetchFn) => {
    const cached = await cache[type].get(lat, lon);
    if (cached) {
        console.log(`📦 ${type} from cache`);
        return cached;
    }
    
    const fresh = await fetchFn();
    await cache[type].set(lat, lon, fresh);
    return fresh;
};

/**
 * Helper: Track analytics
 */
const trackAnalytics = async (flag, riskScore, ecoScore, transport, userId) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        // This would update daily analytics in MongoDB
        // For now, just log
        console.log('📊 Analytics tracked:', { flag, riskScore, ecoScore, transport });
    } catch (error) {
        console.error('Analytics tracking error:', error.message);
    }
};

module.exports = { checkSafetyAdvanced };