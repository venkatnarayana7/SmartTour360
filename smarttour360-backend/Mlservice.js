/**
 * Machine Learning Service for Predictive Safety Analysis
 * Based on Paper Section III-A-1: Ethical AI Analysis Module
 * 
 * Features:
 * - Neural network for risk prediction
 * - Historical data training
 * - Real-time prediction
 * - Model improvement over time
 */

const tf = require('@tensorflow/tfjs-node');
const { MLTraining } = require('../config/database');
const { cache } = require('../config/redis');

let model = null;
let isModelLoaded = false;
let trainingStats = {
  totalSamples: 0,
  lastTrainedAt: null,
  accuracy: 0,
  loss: 0
};

/**
 * Initialize ML Model
 */
const initializeModel = async () => {
  try {
    // Try to load existing model
    try {
      model = await tf.loadLayersModel('file://./ml-models/safety-predictor/model.json');
      console.log('✅ ML Model loaded from disk');
      isModelLoaded = true;
    } catch (loadError) {
      console.log('📦 Creating new ML model...');
      model = createModel();
      isModelLoaded = true;
      console.log('✅ New ML Model created');
    }
  } catch (error) {
    console.error('❌ ML Model initialization error:', error.message);
    console.log('⚠️  Running without ML predictions (using rule-based system)');
    isModelLoaded = false;
  }
};

/**
 * Create Neural Network Model
 * Input: [weatherCode, temp, aqi, crimeRate, historicalRisk, dayOfWeek, month, hour]
 * Output: [riskScore (0-100)]
 */
const createModel = () => {
  const model = tf.sequential();
  
  // Input layer + Hidden layers
  model.add(tf.layers.dense({
    inputShape: [8], // 8 features
    units: 32,
    activation: 'relu',
    kernelInitializer: 'heNormal'
  }));
  
  model.add(tf.layers.dropout({ rate: 0.2 }));
  
  model.add(tf.layers.dense({
    units: 16,
    activation: 'relu'
  }));
  
  model.add(tf.layers.dropout({ rate: 0.2 }));
  
  model.add(tf.layers.dense({
    units: 8,
    activation: 'relu'
  }));
  
  // Output layer (regression: risk score 0-100)
  model.add(tf.layers.dense({
    units: 1,
    activation: 'linear'
  }));
  
  // Compile model
  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'meanSquaredError',
    metrics: ['mae']
  });
  
  return model;
};

/**
 * Prepare features for ML prediction
 */
const prepareFeatures = (weatherCode, temp, aqi, crimeRate, historicalRisk, date = new Date()) => {
  return [
    weatherCode / 100, // Normalize 0-1
    (temp + 20) / 60, // Normalize -20 to 40 → 0-1
    aqi / 150, // Normalize
    crimeRate / 100,
    historicalRisk / 100,
    date.getDay() / 7, // Day of week
    date.getMonth() / 12, // Month
    date.getHours() / 24 // Hour
  ];
};

/**
 * Predict risk score using ML model
 */
const predictRiskScore = async (weatherCode, temp, aqi, crimeRate, historicalRisk, date = new Date()) => {
  if (!isModelLoaded || !model) {
    console.log('⚠️  ML model not available, using fallback');
    return null;
  }
  
  try {
    // Check cache first
    const cacheKey = { weatherCode, temp, aqi, crimeRate, historicalRisk };
    const cached = await cache.mlPrediction.get(cacheKey);
    if (cached) {
      console.log('📦 ML prediction from cache');
      return cached;
    }
    
    // Prepare input
    const features = prepareFeatures(weatherCode, temp, aqi, crimeRate, historicalRisk, date);
    const inputTensor = tf.tensor2d([features]);
    
    // Predict
    const prediction = model.predict(inputTensor);
    const riskScore = (await prediction.data())[0];
    
    // Clean up tensors
    inputTensor.dispose();
    prediction.dispose();
    
    // Clamp to 0-100
    const clampedScore = Math.max(0, Math.min(100, riskScore));
    
    const result = {
      riskScore: Math.round(clampedScore * 10) / 10,
      confidence: calculateConfidence(trainingStats.totalSamples),
      modelVersion: '1.0',
      usedML: true
    };
    
    // Cache result
    await cache.mlPrediction.set(cacheKey, result);
    
    return result;
  } catch (error) {
    console.error('ML Prediction error:', error.message);
    return null;
  }
};

/**
 * Calculate prediction confidence based on training data size
 */
const calculateConfidence = (sampleCount) => {
  if (sampleCount < 100) return 'low';
  if (sampleCount < 1000) return 'medium';
  return 'high';
};

/**
 * Train model with new data
 */
const trainModel = async (batchSize = 100) => {
  if (!isModelLoaded || !model) {
    console.log('⚠️  Cannot train: model not initialized');
    return false;
  }
  
  try {
    console.log('🎓 Starting ML model training...');
    
    // Fetch training data from MongoDB
    const trainingData = await MLTraining.find()
      .sort({ timestamp: -1 })
      .limit(batchSize);
    
    if (trainingData.length < 10) {
      console.log('⚠️  Insufficient training data (need at least 10 samples)');
      return false;
    }
    
    // Prepare tensors
    const features = trainingData.map(d => prepareFeatures(
      d.features.weatherCode,
      d.features.temperature,
      d.features.aqi,
      d.features.crimeRate,
      d.features.historicalRisk,
      new Date(d.timestamp)
    ));
    
    const labels = trainingData.map(d => d.label.riskScore);
    
    const xs = tf.tensor2d(features);
    const ys = tf.tensor2d(labels, [labels.length, 1]);
    
    // Train
    const history = await model.fit(xs, ys, {
      epochs: 50,
      batchSize: 32,
      validationSplit: 0.2,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          if (epoch % 10 === 0) {
            console.log(`Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}, mae = ${logs.mae.toFixed(4)}`);
          }
        }
      }
    });
    
    // Update stats
    trainingStats.totalSamples += trainingData.length;
    trainingStats.lastTrainedAt = new Date();
    trainingStats.loss = history.history.loss[history.history.loss.length - 1];
    trainingStats.accuracy = 100 - (history.history.mae[history.history.mae.length - 1]);
    
    // Clean up
    xs.dispose();
    ys.dispose();
    
    // Save model
    await model.save('file://./ml-models/safety-predictor');
    
    console.log('✅ ML model training complete');
    console.log('📊 Training Stats:', trainingStats);
    
    return true;
  } catch (error) {
    console.error('ML Training error:', error.message);
    return false;
  }
};

/**
 * Add training sample
 */
const addTrainingSample = async (features, label, actualOutcome = null) => {
  try {
    const sample = new MLTraining({
      location: {
        coordinates: [features.lon, features.lat]
      },
      features: {
        weatherCode: features.weatherCode,
        temperature: features.temp,
        aqi: features.aqi,
        crimeRate: features.crimeRate,
        historicalRisk: features.historicalRisk,
        ecoScore: features.ecoScore,
        dayOfWeek: new Date().getDay(),
        month: new Date().getMonth(),
        hour: new Date().getHours()
      },
      label: {
        safetyFlag: label.flag,
        riskScore: label.riskScore
      },
      actualOutcome: actualOutcome
    });
    
    await sample.save();
    console.log('✅ Training sample added to database');
    
    // Auto-train every 100 samples
    const sampleCount = await MLTraining.countDocuments();
    if (sampleCount % 100 === 0) {
      console.log('🎓 Auto-triggering model training...');
      setTimeout(() => trainModel(), 5000); // Train after 5 seconds
    }
    
    return true;
  } catch (error) {
    console.error('Error adding training sample:', error.message);
    return false;
  }
};

/**
 * Get model statistics
 */
const getModelStats = () => {
  return {
    isLoaded: isModelLoaded,
    trainingStats,
    modelSummary: isModelLoaded ? model.summary() : null
  };
};

module.exports = {
  initializeModel,
  predictRiskScore,
  trainModel,
  addTrainingSample,
  getModelStats
};