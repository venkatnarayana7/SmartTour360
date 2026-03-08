const axios = require('axios');

/**
 * SmartTour360 Real-World Crime Integration
 * Uses the Open Police Data API to fetch actual incident counts.
 */
const getLocalCrimeRate = async (lat, lon) => {
  try {
    // Fetches real crimes from the most recent available month [cite: 67]
    const url = `https://data.police.uk/api/crimes-at-location?lat=${lat}&lng=${lon}`;
    
    const response = await axios.get(url);
    
    // The number of real incidents found at this coordinate
    const incidentCount = response.data.length;

    // Convert raw incident count into a 0-100 Risk Score for your AI [cite: 102]
    // 0 incidents = 0 risk | 50+ incidents = 100 risk
    const normalizedRisk = Math.min((incidentCount * 2), 100); 
    
    return {
        score: normalizedRisk,
        actualIncidents: incidentCount
    };
  } catch (error) {
    console.error("Crime API Error:", error.message);
    return { score: 10, actualIncidents: 0 }; // Default to low-risk baseline
  }
};

module.exports = { getLocalCrimeRate };