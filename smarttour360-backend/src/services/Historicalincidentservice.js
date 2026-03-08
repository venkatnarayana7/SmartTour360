/**
 * SmartTour360 Historical Incident Database
 * Based on Paper Section III-B: Historical Incident-Based Safety Classification
 * 
 * Stores and analyzes:
 * - Crime trends over time
 * - Natural disaster history
 * - Political stability incidents
 * - Health/safety warnings
 */

// In-memory database (in production, use MongoDB/PostgreSQL)
const incidentDatabase = {
  // Location format: "lat_lon" rounded to 2 decimals
  locations: {}
};

/**
 * Add a new incident to the historical database
 */
const addIncident = (lat, lon, incidentData) => {
  const locationKey = `${lat.toFixed(2)}_${lon.toFixed(2)}`;
  
  if (!incidentDatabase.locations[locationKey]) {
    incidentDatabase.locations[locationKey] = {
      incidents: [],
      stats: {
        total: 0,
        byType: {},
        byYear: {},
        riskTrend: 'stable' // increasing, decreasing, stable
      }
    };
  }
  
  const incident = {
    ...incidentData,
    timestamp: incidentData.timestamp || new Date().toISOString(),
    id: `incident_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  };
  
  incidentDatabase.locations[locationKey].incidents.push(incident);
  updateLocationStats(locationKey);
  
  return incident;
};

/**
 * Get historical incident data for a location
 */
const getHistoricalIncidents = (lat, lon, options = {}) => {
  const locationKey = `${lat.toFixed(2)}_${lon.toFixed(2)}`;
  const location = incidentDatabase.locations[locationKey];
  
  if (!location) {
    return {
      found: false,
      incidents: [],
      stats: {
        total: 0,
        riskScore: 0,
        trend: 'unknown',
        message: 'No historical data available for this location'
      }
    };
  }
  
  // Filter by time period if specified
  let incidents = location.incidents;
  if (options.months) {
    const cutoffDate = new Date();
    cutoffDate.setMonth(cutoffDate.getMonth() - options.months);
    incidents = incidents.filter(i => new Date(i.timestamp) >= cutoffDate);
  }
  
  // Calculate historical risk score
  const riskScore = calculateHistoricalRisk(incidents);
  
  return {
    found: true,
    incidents: incidents.slice(-10), // Last 10 incidents
    stats: {
      total: location.stats.total,
      recent: incidents.length,
      riskScore,
      trend: location.stats.riskTrend,
      byType: location.stats.byType,
      message: generateHistoricalMessage(riskScore, location.stats.riskTrend)
    }
  };
};

/**
 * Calculate historical risk score (0-100)
 * Based on Paper: Weighted model combining incident severity and frequency
 */
const calculateHistoricalRisk = (incidents) => {
  if (incidents.length === 0) return 0;
  
  // Weight recent incidents more heavily
  const now = new Date();
  let weightedScore = 0;
  let totalWeight = 0;
  
  incidents.forEach(incident => {
    const monthsAgo = (now - new Date(incident.timestamp)) / (1000 * 60 * 60 * 24 * 30);
    const timeWeight = Math.max(0, 1 - (monthsAgo / 24)); // Decay over 24 months
    
    const severityScore = getSeverityScore(incident.type, incident.severity);
    weightedScore += severityScore * timeWeight;
    totalWeight += timeWeight;
  });
  
  const avgRisk = totalWeight > 0 ? weightedScore / totalWeight : 0;
  return Math.min(100, Math.round(avgRisk));
};

/**
 * Get severity score based on incident type
 */
const getSeverityScore = (type, severity = 'medium') => {
  const typeScores = {
    'violent_crime': 80,
    'natural_disaster': 90,
    'political_unrest': 70,
    'property_crime': 40,
    'health_warning': 60,
    'traffic_accident': 30,
    'other': 20
  };
  
  const severityMultipliers = {
    'low': 0.5,
    'medium': 1.0,
    'high': 1.5,
    'critical': 2.0
  };
  
  const baseScore = typeScores[type] || 30;
  const multiplier = severityMultipliers[severity] || 1.0;
  
  return baseScore * multiplier;
};

/**
 * Update location statistics
 */
const updateLocationStats = (locationKey) => {
  const location = incidentDatabase.locations[locationKey];
  const incidents = location.incidents;
  
  location.stats.total = incidents.length;
  
  // Count by type
  location.stats.byType = {};
  incidents.forEach(inc => {
    location.stats.byType[inc.type] = (location.stats.byType[inc.type] || 0) + 1;
  });
  
  // Count by year
  location.stats.byYear = {};
  incidents.forEach(inc => {
    const year = new Date(inc.timestamp).getFullYear();
    location.stats.byYear[year] = (location.stats.byYear[year] || 0) + 1;
  });
  
  // Calculate trend (comparing last 6 months vs previous 6 months)
  const now = new Date();
  const sixMonthsAgo = new Date(now.getTime() - (6 * 30 * 24 * 60 * 60 * 1000));
  const twelveMonthsAgo = new Date(now.getTime() - (12 * 30 * 24 * 60 * 60 * 1000));
  
  const recentCount = incidents.filter(i => new Date(i.timestamp) >= sixMonthsAgo).length;
  const previousCount = incidents.filter(i => {
    const date = new Date(i.timestamp);
    return date >= twelveMonthsAgo && date < sixMonthsAgo;
  }).length;
  
  if (recentCount > previousCount * 1.2) {
    location.stats.riskTrend = 'increasing';
  } else if (recentCount < previousCount * 0.8) {
    location.stats.riskTrend = 'decreasing';
  } else {
    location.stats.riskTrend = 'stable';
  }
};

/**
 * Generate human-readable message about historical risk
 */
const generateHistoricalMessage = (riskScore, trend) => {
  let message = '';
  
  if (riskScore < 20) {
    message = 'Excellent historical safety record';
  } else if (riskScore < 40) {
    message = 'Good safety history with minimal incidents';
  } else if (riskScore < 60) {
    message = 'Moderate incident history';
  } else if (riskScore < 80) {
    message = 'Elevated incident frequency';
  } else {
    message = 'Significant historical safety concerns';
  }
  
  if (trend === 'increasing') {
    message += ' - incidents trending upward';
  } else if (trend === 'decreasing') {
    message += ' - safety improving over time';
  }
  
  return message;
};

/**
 * Seed database with sample historical data (for testing)
 */
const seedSampleData = () => {
  // London area incidents
  addIncident(51.49, -0.12, {
    type: 'property_crime',
    severity: 'low',
    description: 'Theft reported',
    timestamp: new Date('2025-01-15').toISOString()
  });
  
  addIncident(51.49, -0.12, {
    type: 'traffic_accident',
    severity: 'medium',
    description: 'Road collision',
    timestamp: new Date('2025-12-20').toISOString()
  });
  
  addIncident(51.49, -0.12, {
    type: 'violent_crime',
    severity: 'high',
    description: 'Assault incident',
    timestamp: new Date('2024-11-10').toISOString()
  });
  
  // High-risk area example
  addIncident(40.71, -74.01, {
    type: 'natural_disaster',
    severity: 'critical',
    description: 'Hurricane warning',
    timestamp: new Date('2024-09-15').toISOString()
  });
  
  console.log('✅ Historical incident database seeded with sample data');
};

// Initialize with sample data
seedSampleData();

module.exports = {
  addIncident,
  getHistoricalIncidents,
  calculateHistoricalRisk
};