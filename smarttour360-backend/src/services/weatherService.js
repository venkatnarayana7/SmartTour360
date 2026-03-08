const axios = require('axios');
const { weatherApiUrl } = require('../config/environment');

const getAlertsByLocation = async (lat, lon) => {
  try {
    // Open-Meteo works globally and doesn't require keys
    const response = await axios.get(weatherApiUrl, {
      params: {
        latitude: lat,
        longitude: lon,
        current: 'temperature_2m,weather_code',
        daily: 'weather_code,uv_index_max',
        timezone: 'auto'
      }
    });

    const data = response.data;
    
    // In Open-Meteo, weather_code 95-99 indicates thunderstorms (Safety Risk)
    const isStormy = data.current.weather_code >= 95;

    return {
      currentTemp: data.current.temperature_2m,
      weatherCode: data.current.weather_code,
      // This feeds into your "Safety Prediction" (Predictive Alerts)
      safetyStatus: isStormy ? 'Extreme Weather Detected' : 'Clear',
      isGlobal: true
    };
  } catch (error) {
    console.error('Global Weather Service Error:', error.message);
    throw new Error('Could not fetch global safety data.');
  }
};

module.exports = { getAlertsByLocation };