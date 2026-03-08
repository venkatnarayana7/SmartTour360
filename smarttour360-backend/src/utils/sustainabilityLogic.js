/**
 * SmartTour360 Sustainability Scorer
 * Based on Patent Table 1: Sustainability Scoring parameters.
 */
const calculateSustainabilityScore = (transportType, airQualityIndex) => {
  let score = 100;

  // 1. Transport Impact (Based on Patent Section 125: Eco-friendly transport)
  const transportImpact = {
    'train': 5,
    'bus': 10,
    'flight': 50,
    'private_car': 30
  };

  score -= (transportImpact[transportType] || 20);

  // 2. Environmental Health (Air Quality impact)
  // Higher AQI = More pollution = Lower sustainability score
  if (airQualityIndex > 100) score -= 20; 
  if (airQualityIndex > 50) score -= 10;

  // Ensure score stays within 0-100
  const finalScore = Math.max(0, Math.min(100, score));

  return {
    score: finalScore,
    level: finalScore > 80 ? 'High' : (finalScore > 50 ? 'Moderate' : 'Low'),
    metrics: {
      carbonFootprint: transportType === 'flight' ? 'High' : 'Low',
      localImpact: airQualityIndex < 50 ? 'Positive' : 'Neutral'
    }
  };
};

module.exports = { calculateSustainabilityScore };