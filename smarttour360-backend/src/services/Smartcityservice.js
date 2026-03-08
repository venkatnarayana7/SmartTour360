/**
 * Smart City IoT Integration Service
 * Based on Paper Section V: Smart City Integration
 * 
 * Features:
 * - Real-time crowd density monitoring
 * - Traffic congestion data
 * - Environmental sensors
 * - Emergency alerts
 * - Public transport status
 */

const axios = require('axios');
const { cache } = require('../config/redis');

/**
 * Get crowd density data from city IoT sensors
 * Simulated for now - integrate with real city APIs
 */
const getCrowdDensity = async (lat, lon, radius = 500) => {
  try {
    // Check cache first
    const cacheKey = `crowd:${lat}:${lon}:${radius}`;
    const cached = await cache.get(cacheKey);
    if (cached) {
      console.log('📦 Crowd density from cache');
      return cached;
    }
    
    // In production, integrate with:
    // - Google Places API (Popular Times)
    // - City WiFi Analytics
    // - Mobile Network Data
    // - CCTV-based crowd detection
    
    // Simulated data for now
    const hour = new Date().getHours();
    const dayOfWeek = new Date().getDay();
    
    let baseDensity = 30; // Base crowd density %
    
    // Peak hours adjustment (8-10 AM, 5-7 PM)
    if ((hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 19)) {
      baseDensity += 40;
    }
    
    // Weekend adjustment
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      baseDensity += 20;
    }
    
    // Add randomness
    baseDensity += Math.random() * 15;
    
    const density = Math.min(100, Math.round(baseDensity));
    
    let level = 'low';
    let alert = null;
    
    if (density > 80) {
      level = 'extreme';
      alert = {
        type: 'overcrowding',
        severity: 'high',
        message: '⚠️ EXTREME CROWDING: Area is severely overcrowded. Consider alternative locations.'
      };
    } else if (density > 60) {
      level = 'high';
      alert = {
        type: 'high_crowd',
        severity: 'medium',
        message: '⚠️ HIGH CROWD LEVELS: Area is busy. Expect delays and crowding.'
      };
    } else if (density > 40) {
      level = 'moderate';
    }
    
    const result = {
      density_percentage: density,
      level,
      alert,
      estimated_people: Math.round((density / 100) * (radius * radius * Math.PI / 10)),
      peak_hours: [
        { start: '08:00', end: '10:00', density: 85 },
        { start: '17:00', end: '19:00', density: 90 }
      ],
      recommendations: density > 60 ? [
        'Visit during off-peak hours (10 AM - 4 PM)',
        'Consider nearby alternative locations',
        'Allow extra time for navigation'
      ] : [],
      data_source: 'City IoT Sensors (Simulated)',
      timestamp: new Date().toISOString()
    };
    
    // Cache for 5 minutes
    await cache.set(cacheKey, result, 300);
    
    return result;
  } catch (error) {
    console.error('Crowd density error:', error.message);
    return {
      density_percentage: 30,
      level: 'unknown',
      alert: null,
      data_source: 'Fallback estimate'
    };
  }
};

/**
 * Get traffic congestion data
 */
const getTrafficStatus = async (lat, lon, radius = 2000) => {
  try {
    // In production, integrate with:
    // - Google Maps Traffic API
    // - TomTom Traffic API
    // - City traffic sensors
    // - Waze data
    
    // Simulated traffic data
    const hour = new Date().getHours();
    let congestionLevel = 1; // 1-5 scale
    
    // Rush hour traffic
    if ((hour >= 7 && hour <= 9) || (hour >= 16 && hour <= 19)) {
      congestionLevel = 4;
    } else if ((hour >= 10 && hour <= 15)) {
      congestionLevel = 2;
    } else {
      congestionLevel = 1;
    }
    
    const avgSpeed = 60 - (congestionLevel * 10); // km/h
    const delayMinutes = congestionLevel * 5;
    
    let status = 'clear';
    if (congestionLevel >= 4) status = 'heavy';
    else if (congestionLevel >= 3) status = 'moderate';
    else if (congestionLevel >= 2) status = 'light';
    
    return {
      congestion_level: congestionLevel,
      status,
      average_speed: avgSpeed,
      estimated_delay: delayMinutes,
      incidents: [], // Road incidents, accidents, etc.
      alternative_routes: congestionLevel >= 3 ? [
        { name: 'Alternative Route A', delay: delayMinutes - 5 },
        { name: 'Alternative Route B', delay: delayMinutes - 3 }
      ] : [],
      recommendations: congestionLevel >= 4 ? [
        'Consider public transport instead',
        'Delay departure by 30-60 minutes',
        'Use alternative routes suggested above'
      ] : [],
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Traffic status error:', error.message);
    return { status: 'unknown' };
  }
};

/**
 * Get environmental sensor data
 */
const getEnvironmentalData = async (lat, lon) => {
  try {
    const cached = await cache.get(`env:${lat}:${lon}`);
    if (cached) return cached;
    
    // In production, integrate with:
    // - City air quality sensors
    // - Noise level sensors
    // - Temperature/humidity sensors
    // - Pollen counters
    
    const data = {
      air_quality: {
        pm25: 15 + Math.random() * 20,
        pm10: 25 + Math.random() * 30,
        no2: 10 + Math.random() * 15,
        o3: 30 + Math.random() * 20,
        level: 'good'
      },
      noise_level: {
        decibels: 45 + Math.random() * 30,
        level: 'moderate',
        description: 'Typical urban background noise'
      },
      temperature: 15 + Math.random() * 15,
      humidity: 50 + Math.random() * 30,
      uv_index: Math.floor(Math.random() * 11),
      pollen_count: {
        level: 'low',
        types: ['grass', 'tree']
      },
      recommendations: [],
      timestamp: new Date().toISOString()
    };
    
    // Air quality alerts
    if (data.air_quality.pm25 > 35) {
      data.air_quality.level = 'unhealthy';
      data.recommendations.push('Consider wearing a mask outdoors');
      data.recommendations.push('Limit prolonged outdoor activities');
    }
    
    // UV alerts
    if (data.uv_index >= 8) {
      data.recommendations.push('High UV - wear sunscreen and protective clothing');
    }
    
    await cache.set(`env:${lat}:${lon}`, data, 600); // 10 min cache
    
    return data;
  } catch (error) {
    console.error('Environmental data error:', error.message);
    return null;
  }
};

/**
 * Get public transport status
 */
const getPublicTransportStatus = async (lat, lon) => {
  try {
    // In production, integrate with:
    // - Transit APIs (GTFS)
    // - City transport APIs
    // - Real-time arrival data
    
    const modes = ['bus', 'train', 'metro', 'tram'];
    const status = modes.map(mode => ({
      type: mode,
      status: Math.random() > 0.1 ? 'operational' : 'delayed',
      delays: Math.random() > 0.9 ? Math.floor(Math.random() * 20) : 0,
      next_arrival: Math.floor(Math.random() * 15) + 1, // minutes
      frequency: Math.floor(Math.random() * 20) + 5 // minutes
    }));
    
    const hasDelays = status.some(s => s.status === 'delayed');
    
    return {
      services: status,
      overall_status: hasDelays ? 'delays' : 'normal',
      alerts: hasDelays ? [{
        type: 'service_delay',
        message: 'Some public transport services experiencing delays'
      }] : [],
      recommendations: hasDelays ? [
        'Allow extra time for public transport',
        'Check real-time arrivals before departure'
      ] : [],
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Public transport status error:', error.message);
    return null;
  }
};

/**
 * Get emergency alerts for area
 */
const getEmergencyAlerts = async (lat, lon, radius = 5000) => {
  try {
    // In production, integrate with:
    // - Emergency broadcast systems
    // - Police alerts
    // - Fire/rescue alerts
    // - Weather warnings
    
    // Simulated - usually no alerts
    const hasAlert = Math.random() < 0.05; // 5% chance of alert
    
    if (!hasAlert) {
      return {
        active_alerts: [],
        status: 'all_clear'
      };
    }
    
    const alertTypes = [
      {
        type: 'weather_warning',
        severity: 'medium',
        message: 'Heavy rain warning in effect for the next 2 hours',
        expires: new Date(Date.now() + 7200000).toISOString()
      },
      {
        type: 'traffic_incident',
        severity: 'low',
        message: 'Road closure due to maintenance work',
        location: 'Main Street',
        expires: new Date(Date.now() + 3600000).toISOString()
      }
    ];
    
    return {
      active_alerts: [alertTypes[Math.floor(Math.random() * alertTypes.length)]],
      status: 'active_alerts'
    };
  } catch (error) {
    console.error('Emergency alerts error:', error.message);
    return { active_alerts: [], status: 'unknown' };
  }
};

/**
 * Get comprehensive Smart City data
 */
const getSmartCityData = async (lat, lon) => {
  try {
    console.log('🏙️  Fetching Smart City IoT data...');
    
    const [crowd, traffic, environmental, transport, alerts] = await Promise.all([
      getCrowdDensity(lat, lon),
      getTrafficStatus(lat, lon),
      getEnvironmentalData(lat, lon),
      getPublicTransportStatus(lat, lon),
      getEmergencyAlerts(lat, lon)
    ]);
    
    // Calculate overall city status
    let overallRisk = 0;
    const risks = [];
    
    if (crowd.density_percentage > 70) {
      overallRisk += 20;
      risks.push('High crowd density');
    }
    
    if (traffic.congestion_level >= 4) {
      overallRisk += 15;
      risks.push('Heavy traffic congestion');
    }
    
    if (environmental?.air_quality?.level === 'unhealthy') {
      overallRisk += 15;
      risks.push('Poor air quality');
    }
    
    if (alerts.active_alerts.length > 0) {
      overallRisk += 25;
      risks.push('Active emergency alerts');
    }
    
    return {
      crowd_density: crowd,
      traffic: traffic,
      environmental: environmental,
      public_transport: transport,
      emergency_alerts: alerts,
      smart_city_risk: {
        score: overallRisk,
        level: overallRisk > 50 ? 'high' : overallRisk > 25 ? 'medium' : 'low',
        factors: risks
      },
      data_quality: 'simulated', // Change to 'live' when integrated with real APIs
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Smart City data error:', error.message);
    return null;
  }
};

module.exports = {
  getCrowdDensity,
  getTrafficStatus,
  getEnvironmentalData,
  getPublicTransportStatus,
  getEmergencyAlerts,
  getSmartCityData
};