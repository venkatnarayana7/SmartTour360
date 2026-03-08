const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  port: process.env.PORT || 5000,
  // Switched to a global provider to support India and beyond
  weatherApiUrl: 'https://api.open-meteo.com/v1/forecast',
  nodeEnv: process.env.NODE_ENV || 'development'
};