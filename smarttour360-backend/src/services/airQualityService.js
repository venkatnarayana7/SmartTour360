const axios = require('axios');

const getLiveAQI = async (lat, lon) => {
  try {
    // OpenAQ is free and open-source. We search for the nearest measuring station.
    const url = `https://api.openaq.org/v2/latest?coordinates=${lat},${lon}&radius=50000&limit=1`;
    
    const response = await axios.get(url);
    
    if (response.data.results && response.data.results.length > 0) {
      const measurements = response.data.results[0].measurements;
      // We look for PM25 (Fine particulate matter) as a key sustainability metric [cite: 126]
      const pm25 = measurements.find(m => m.parameter === 'pm25');
      return pm25 ? pm25.value : 15; // Return value or a safe 'Green' baseline
    }
    return 15; 
  } catch (error) {
    console.error("OpenAQ Service Error:", error.message);
    return 15; // Fallback to a healthy baseline
  }
};

module.exports = { getLiveAQI };