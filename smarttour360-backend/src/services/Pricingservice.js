/**
 * SmartTour360 Dynamic Pricing Intelligence
 * Based on Paper Section III-A-2: API Integration Layer - pricing trend analysis
 * 
 * Features:
 * - Real-time price monitoring
 * - Surge pricing detection
 * - Price fairness alerts
 * - Historical price comparison
 */

// Simulated pricing database (in production, integrate with travel APIs)
const pricingDatabase = {
  routes: {}
};

/**
 * Get dynamic pricing intelligence for a route
 * @param {string} origin - Origin location
 * @param {string} destination - Destination location  
 * @param {string} transport - Transport type (train, bus, flight, etc.)
 * @param {string} date - Travel date (YYYY-MM-DD)
 * @returns {object} Pricing intelligence with fairness alerts
 */
const getPricingIntelligence = (origin, destination, transport, date = null) => {
  const routeKey = `${origin}_${destination}_${transport}`;
  
  // Simulate current price (in production, fetch from real APIs)
  const currentPrice = simulateCurrentPrice(transport, date);
  const historicalAvg = simulateHistoricalAverage(transport);
  const peakPrice = historicalAvg * 1.5;
  const fairPrice = historicalAvg * 1.1;
  
  // Calculate price deviation
  const priceDeviation = ((currentPrice - historicalAvg) / historicalAvg) * 100;
  
  // Determine price fairness level
  let fairnessLevel = 'fair';
  let fairnessMessage = '';
  let alert = null;
  
  if (currentPrice > peakPrice) {
    fairnessLevel = 'unfair';
    fairnessMessage = 'Price is significantly above normal range';
    alert = {
      type: 'price_surge',
      severity: 'high',
      message: `⚠️ PRICE ALERT: Current price is ${Math.round(priceDeviation)}% higher than average. Consider alternative dates or transport.`
    };
  } else if (currentPrice > fairPrice) {
    fairnessLevel = 'elevated';
    fairnessMessage = 'Price is moderately above average';
    alert = {
      type: 'price_elevated',
      severity: 'medium',
      message: `💰 Elevated pricing detected (${Math.round(priceDeviation)}% above average). You may find better rates on different dates.`
    };
  } else if (currentPrice < historicalAvg * 0.8) {
    fairnessLevel = 'excellent';
    fairnessMessage = 'Great price - below average';
    alert = {
      type: 'price_deal',
      severity: 'low',
      message: `✓ Good deal! Price is ${Math.abs(Math.round(priceDeviation))}% below average.`
    };
  } else {
    fairnessLevel = 'fair';
    fairnessMessage = 'Price is within normal range';
  }
  
  return {
    current_price: currentPrice,
    currency: 'USD',
    historical_average: Math.round(historicalAvg),
    price_range: {
      min: Math.round(historicalAvg * 0.7),
      max: Math.round(peakPrice)
    },
    price_deviation: Math.round(priceDeviation),
    fairness: {
      level: fairnessLevel,
      message: fairnessMessage,
      score: calculateFairnessScore(currentPrice, historicalAvg, peakPrice)
    },
    alert,
    recommendations: generatePricingRecommendations(currentPrice, historicalAvg, transport, date)
  };
};

/**
 * Calculate price fairness score (0-100)
 * 100 = excellent price, 0 = unfair price
 */
const calculateFairnessScore = (currentPrice, avgPrice, peakPrice) => {
  if (currentPrice <= avgPrice * 0.8) return 100; // Excellent deal
  if (currentPrice <= avgPrice) return 90; // Good price
  if (currentPrice <= avgPrice * 1.1) return 75; // Fair
  if (currentPrice <= avgPrice * 1.3) return 50; // Elevated
  if (currentPrice <= peakPrice) return 25; // High
  return 10; // Unfair surge pricing
};

/**
 * Generate pricing recommendations based on analysis
 */
const generatePricingRecommendations = (currentPrice, avgPrice, transport, date) => {
  const recommendations = [];
  
  if (currentPrice > avgPrice * 1.3) {
    recommendations.push('Consider booking for a different date to save money');
    recommendations.push('Check alternative transport options (train/bus may be cheaper)');
    recommendations.push('Set a price alert to be notified when rates drop');
  } else if (currentPrice > avgPrice * 1.1) {
    recommendations.push('Price is slightly elevated - booking soon may help');
    if (transport === 'flight') {
      recommendations.push('Try booking for mid-week travel for better rates');
    }
  } else if (currentPrice < avgPrice * 0.9) {
    recommendations.push('Excellent time to book - price is below average');
    recommendations.push('Lock in this rate before prices increase');
  } else {
    recommendations.push('Current price is reasonable for this route');
  }
  
  return recommendations;
};

/**
 * Simulate current price (in production, fetch from real travel APIs)
 */
const simulateCurrentPrice = (transport, date) => {
  const basePrices = {
    'flight': 250,
    'train': 80,
    'bus': 45,
    'private_car': 120
  };
  
  let price = basePrices[transport] || 100;
  
  // Add date-based variation
  if (date) {
    const travelDate = new Date(date);
    const dayOfWeek = travelDate.getDay();
    
    // Weekend surcharge
    if (dayOfWeek === 5 || dayOfWeek === 6) {
      price *= 1.3;
    }
    
    // Peak season (June-August)
    const month = travelDate.getMonth();
    if (month >= 5 && month <= 7) {
      price *= 1.4;
    }
  }
  
  // Add random variation (±15%)
  price *= (0.85 + Math.random() * 0.3);
  
  return Math.round(price);
};

/**
 * Simulate historical average price
 */
const simulateHistoricalAverage = (transport) => {
  const avgPrices = {
    'flight': 220,
    'train': 75,
    'bus': 40,
    'private_car': 100
  };
  
  return avgPrices[transport] || 90;
};

/**
 * Get price comparison across different transport modes
 */
const comparePrices = (origin, destination, date = null) => {
  const transportTypes = ['flight', 'train', 'bus', 'private_car'];
  const comparison = transportTypes.map(transport => {
    const pricing = getPricingIntelligence(origin, destination, transport, date);
    return {
      transport,
      price: pricing.current_price,
      fairness: pricing.fairness.level,
      savings: pricing.historical_average - pricing.current_price
    };
  });
  
  // Sort by price (cheapest first)
  comparison.sort((a, b) => a.price - b.price);
  
  return {
    cheapest: comparison[0],
    options: comparison,
    recommendation: `${comparison[0].transport} is the most economical option at $${comparison[0].price}`
  };
};

module.exports = {
  getPricingIntelligence,
  comparePrices
};