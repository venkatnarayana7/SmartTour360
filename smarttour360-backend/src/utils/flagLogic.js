/**
 * SmartTour360 Enhanced Safety Flag Logic
 * Based on Paper Section III-B & III-C: Historical Incident-Based Safety Classification with XAI
 * 
 * Formula: R = (Weather * 0.3) + (Crime * 0.3) + (Historical * 0.2) + (Eco * 0.2)
 */

// Normalize weather code to 0-100 risk scale
const normalizeWeatherRisk = (weatherCode, temp) => {
    let risk = 0;
    
    // WMO Weather Code categorization
    if (weatherCode >= 95) risk = 100;        // Thunderstorms (severe)
    else if (weatherCode >= 80) risk = 80;    // Heavy rain/showers
    else if (weatherCode >= 71) risk = 60;    // Snow
    else if (weatherCode >= 61) risk = 40;    // Rain
    else if (weatherCode >= 51) risk = 30;    // Drizzle
    else if (weatherCode >= 45) risk = 20;    // Fog
    else risk = 10;                            // Clear/partly cloudy
    
    // Adjust for extreme temperatures
    if (temp < 0 || temp > 40) risk += 15;
    else if (temp < 5 || temp > 35) risk += 10;
    
    return Math.min(risk, 100);
};

// Helper function for weather descriptions
const getWeatherDescription = (code) => {
    if (code >= 95) return 'thunderstorms';
    if (code >= 80) return 'heavy rain';
    if (code >= 71) return 'snow';
    if (code >= 61) return 'rain';
    if (code >= 51) return 'drizzle';
    if (code >= 45) return 'fog';
    return 'clear/partly cloudy';
};

/**
 * Enhanced Safety Flag Calculation with Historical Data
 * @param {number} weatherCode - WMO weather code
 * @param {number} temp - Temperature in Celsius
 * @param {number} ecoScore - Sustainability score (0-100)
 * @param {object} crimeData - Real-time crime data
 * @param {object} historicalData - Historical incident data (optional)
 * @returns {object} Safety flag result with detailed explanation
 */
const calculateSafetyFlag = (weatherCode, temp, ecoScore, crimeData, historicalData = null) => {
    // Parse ecoScore if it's a string like "50%"
    let parsedEcoScore = ecoScore;
    if (typeof ecoScore === 'string') {
        parsedEcoScore = parseFloat(ecoScore.replace('%', ''));
    }
    
    // Ensure crimeData.score exists and is valid
    const crimeScore = crimeData?.score || 0;
    
    // Incorporate historical incident risk if available
    const historicalRisk = historicalData?.stats?.riskScore || 0;
    const historicalTrend = historicalData?.stats?.trend || 'unknown';
    
    // 1. Normalize individual risks to 0-100 scale
    const situationalRisk = normalizeWeatherRisk(weatherCode, temp);
    const structuralRisk = crimeScore;
    const ecoRisk = 100 - parsedEcoScore;
    
    // 2. Enhanced Weighted Risk Formula (Updated to include historical data)
    // R = (Weather * 0.3) + (Crime * 0.3) + (Historical * 0.2) + (Eco * 0.2)
    const R = (situationalRisk * 0.3) + (structuralRisk * 0.3) + 
              (historicalRisk * 0.2) + (ecoRisk * 0.2);
    
    let flag = 'Green';
    let status = 'Safe/Low Risk';
    let explanation = '';
    let recommendations = [];
    
    // Build detailed, explainable reasoning (XAI)
    const reasons = [];
    const weatherDesc = getWeatherDescription(weatherCode);
    const crimeIncidents = crimeData.actualIncidents || 0;
    const historicalIncidents = historicalData?.stats?.total || 0;
    
    // DEBUG LOGGING
    console.log('🔍 Safety Calculation Debug:', {
        parsedEcoScore,
        ecoRisk,
        situationalRisk,
        structuralRisk,
        historicalRisk,
        R,
        conditions: {
            'R > 70': R > 70,
            'weatherCode >= 95': weatherCode >= 95,
            'structuralRisk > 75': structuralRisk > 75,
            'historicalRisk > 60': historicalRisk > 60,
            'R > 40': R > 40,
            'ecoScore < 60': parsedEcoScore < 60,
            'structuralRisk > 40': structuralRisk > 40
        }
    });
    
    // Red Flag (High Risk) - CRITICAL SAFETY CONCERNS
    if (R > 70 || weatherCode >= 95 || structuralRisk > 75 || historicalRisk > 75) {
        flag = 'Red';
        status = 'High Risk';
        
        if (weatherCode >= 95) {
            reasons.push(`severe weather alert (${weatherDesc})`);
            recommendations.push('Monitor weather updates before departure');
            recommendations.push('Consider postponing travel until conditions improve');
        }
        if (structuralRisk > 75) {
            reasons.push(`${crimeIncidents} recent crime incidents reported in area`);
            recommendations.push('Avoid traveling alone, especially at night');
            recommendations.push('Keep valuables secured and stay in well-lit areas');
        }
        if (historicalRisk > 75) {
            reasons.push(`${historicalIncidents} historical safety incidents recorded`);
            if (historicalTrend === 'increasing') {
                reasons.push('safety incidents trending upward');
                recommendations.push('This area shows increasing safety concerns');
            }
        }
        if (ecoRisk > 70) {
            reasons.push('very high environmental impact');
            recommendations.push('Consider eco-friendly transport alternatives');
        }
        
        explanation = `⚠️ WARNING: This route is flagged RED due to ${reasons.join(', ')}. We strongly recommend alternative routes or postponing travel.`;
    }
    // Yellow Flag (Moderate Risk) - CAUTION ADVISED
    else if (R > 40 || parsedEcoScore < 60 || structuralRisk > 40 || historicalRisk > 40) {
        flag = 'Yellow';
        status = 'Moderate Risk';
        
        if (parsedEcoScore < 60) {
            reasons.push(`elevated environmental impact (${parsedEcoScore}% eco-score)`);
            recommendations.push(`Consider switching to train or bus for better sustainability`);
        }
        if (structuralRisk > 40) {
            reasons.push(`${crimeIncidents} safety incidents reported in the area`);
            recommendations.push('Stay alert and aware of your surroundings');
        }
        if (historicalRisk > 40) {
            reasons.push(`${historicalIncidents} past incidents on record`);
            if (historicalTrend === 'increasing') {
                reasons.push('incidents trending upward');
                recommendations.push('Check local news for recent updates');
            } else if (historicalTrend === 'decreasing') {
                recommendations.push('Safety conditions have been improving');
            }
        }
        if (situationalRisk > 30) {
            reasons.push(`moderate weather conditions (${weatherDesc})`);
            recommendations.push('Pack appropriate clothing and check weather before departure');
        }
        if (temp < 5 || temp > 35) {
            reasons.push(`extreme temperature (${temp}°C)`);
            recommendations.push('Take precautions for extreme temperature conditions');
        }
        
        explanation = `⚠️ CAUTION: This route is flagged YELLOW due to ${reasons.join(', ')}. Proceed with awareness and preparation.`;
    }
    // Green Flag (Safe) - OPTIMAL CONDITIONS
    else {
        flag = 'Green';
        status = 'Safe/Low Risk';
        
        const positives = [];
        positives.push(`weather is ${weatherDesc}`);
        if (crimeIncidents === 0) {
            positives.push('no recent crime incidents');
        } else {
            positives.push(`low crime rate (${crimeIncidents} minor incidents)`);
        }
        if (historicalIncidents > 0 && historicalRisk < 30) {
            positives.push(`good historical safety record`);
            if (historicalTrend === 'decreasing') {
                positives.push('safety improving over time');
            }
        }
        positives.push(`${parsedEcoScore}% sustainability score`);
        
        explanation = `✓ SAFE: Optimal conditions for travel. ${positives.join(', ')}. Safe to proceed.`;
        recommendations.push('Enjoy your trip and travel responsibly');
    }
    
    return {
        flag,
        status,
        explanation,
        recommendations,
        riskScore: Math.round(R * 10) / 10,
        breakdown: {
            situationalRisk: Math.round(situationalRisk),
            structuralRisk: Math.round(structuralRisk),
            historicalRisk: Math.round(historicalRisk),
            ecoRisk: Math.round(ecoRisk)
        },
        factors: {
            weather: weatherDesc,
            temperature: `${temp}°C`,
            crime_incidents: crimeIncidents,
            historical_incidents: historicalIncidents,
            historical_trend: historicalTrend,
            eco_score: parsedEcoScore
        }
    };
};

module.exports = { calculateSafetyFlag };