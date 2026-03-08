/**
 * MongoDB Database Configuration
 * Stores: Historical incidents, user preferences, ML training data
 */

const mongoose = require('mongoose');

const connectDatabase = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smarttour360';
    
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('✅ MongoDB connected successfully');
    console.log('📊 Database:', mongoose.connection.name);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    console.log('⚠️  Running in fallback mode with in-memory storage');
  }
};

// Incident Schema
const incidentSchema = new mongoose.Schema({
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      index: '2dsphere' // Geospatial index for location queries
    }
  },
  type: {
    type: String,
    enum: ['violent_crime', 'natural_disaster', 'political_unrest', 'property_crime', 'health_warning', 'traffic_accident', 'other'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  description: String,
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  source: String,
  verified: {
    type: Boolean,
    default: false
  },
  metadata: {
    casualties: Number,
    affectedArea: Number,
    resolution: String
  }
}, {
  timestamps: true
});

// ML Training Data Schema
const mlTrainingSchema = new mongoose.Schema({
  location: {
    type: {
      type: String,
      default: 'Point'
    },
    coordinates: [Number]
  },
  features: {
    weatherCode: Number,
    temperature: Number,
    aqi: Number,
    crimeRate: Number,
    historicalRisk: Number,
    ecoScore: Number,
    dayOfWeek: Number,
    month: Number,
    hour: Number
  },
  label: {
    safetyFlag: String, // 'green', 'yellow', 'red'
    riskScore: Number
  },
  actualOutcome: {
    incidentOccurred: Boolean,
    incidentType: String,
    severity: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// User Preferences Schema
const userPreferenceSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true
  },
  preferences: {
    language: {
      type: String,
      default: 'en'
    },
    currency: {
      type: String,
      default: 'USD'
    },
    sustainabilityPriority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    riskTolerance: {
      type: String,
      enum: ['conservative', 'moderate', 'adventurous'],
      default: 'moderate'
    },
    transportPreferences: [String],
    notificationSettings: {
      email: Boolean,
      push: Boolean,
      sms: Boolean,
      alerts: {
        priceChanges: Boolean,
        safetyUpdates: Boolean,
        weatherWarnings: Boolean
      }
    }
  },
  travelHistory: [{
    location: {
      type: {
        type: String,
        default: 'Point'
      },
      coordinates: [Number]
    },
    transport: String,
    date: Date,
    safetyFlag: String,
    satisfaction: Number
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: Date
});

// Analytics Schema
const analyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    index: true
  },
  metrics: {
    totalQueries: Number,
    uniqueUsers: Number,
    flagDistribution: {
      green: Number,
      yellow: Number,
      red: Number
    },
    avgRiskScore: Number,
    avgEcoScore: Number,
    popularRoutes: [{
      origin: String,
      destination: String,
      count: Number
    }],
    transportUsage: Map
  }
}, {
  timestamps: true
});

const Incident = mongoose.model('Incident', incidentSchema);
const MLTraining = mongoose.model('MLTraining', mlTrainingSchema);
const UserPreference = mongoose.model('UserPreference', userPreferenceSchema);
const Analytics = mongoose.model('Analytics', analyticsSchema);

module.exports = {
  connectDatabase,
  Incident,
  MLTraining,
  UserPreference,
  Analytics,
  mongoose
};