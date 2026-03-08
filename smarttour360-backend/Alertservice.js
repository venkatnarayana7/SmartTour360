/**
 * Real-time Alerts Service
 * WebSocket-based push notifications for:
 * - Safety flag changes
 * - Price drops
 * - Weather warnings
 * - Emergency alerts
 * - Crowd density updates
 */

const WebSocket = require('ws');
const { EventEmitter } = require('events');

class AlertService extends EventEmitter {
  constructor() {
    super();
    this.clients = new Map(); // userId -> WebSocket connection
    this.subscriptions = new Map(); // userId -> Set of alert types
    this.alertHistory = new Map(); // userId -> Array of alerts
    this.wss = null;
  }

  /**
   * Initialize WebSocket server
   */
  initialize(server) {
    this.wss = new WebSocket.Server({ server, path: '/ws/alerts' });
    
    this.wss.on('connection', (ws, req) => {
      console.log('📡 New WebSocket connection');
      
      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message);
          this.handleClientMessage(ws, data);
        } catch (error) {
          console.error('WebSocket message error:', error.message);
          ws.send(JSON.stringify({ error: 'Invalid message format' }));
        }
      });
      
      ws.on('close', () => {
        // Remove disconnected client
        for (const [userId, client] of this.clients.entries()) {
          if (client === ws) {
            this.clients.delete(userId);
            console.log(`📡 Client ${userId} disconnected`);
            break;
          }
        }
      });
      
      ws.on('error', (error) => {
        console.error('WebSocket error:', error.message);
      });
      
      // Send welcome message
      ws.send(JSON.stringify({
        type: 'connected',
        message: 'Connected to SmartTour360 Alert Service',
        timestamp: new Date().toISOString()
      }));
    });
    
    console.log('✅ WebSocket Alert Service initialized');
  }

  /**
   * Handle client messages (subscribe, unsubscribe, etc.)
   */
  handleClientMessage(ws, data) {
    const { action, userId, alertTypes, location } = data;
    
    switch (action) {
      case 'subscribe':
        this.subscribeClient(ws, userId, alertTypes, location);
        break;
      
      case 'unsubscribe':
        this.unsubscribeClient(userId, alertTypes);
        break;
      
      case 'get_history':
        this.sendAlertHistory(ws, userId);
        break;
      
      case 'ping':
        ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
        break;
      
      default:
        ws.send(JSON.stringify({ error: 'Unknown action' }));
    }
  }

  /**
   * Subscribe client to alerts
   */
  subscribeClient(ws, userId, alertTypes = [], location = null) {
    this.clients.set(userId, ws);
    
    if (!this.subscriptions.has(userId)) {
      this.subscriptions.set(userId, new Set());
    }
    
    const userSubs = this.subscriptions.get(userId);
    alertTypes.forEach(type => userSubs.add(type));
    
    // Store location for location-based alerts
    ws.userId = userId;
    ws.location = location;
    
    ws.send(JSON.stringify({
      type: 'subscribed',
      userId,
      alertTypes: Array.from(userSubs),
      message: `Subscribed to ${userSubs.size} alert types`,
      timestamp: new Date().toISOString()
    }));
    
    console.log(`✅ User ${userId} subscribed to alerts:`, Array.from(userSubs));
  }

  /**
   * Unsubscribe client from alerts
   */
  unsubscribeClient(userId, alertTypes = []) {
    if (!this.subscriptions.has(userId)) return;
    
    const userSubs = this.subscriptions.get(userId);
    
    if (alertTypes.length === 0) {
      // Unsubscribe from all
      this.subscriptions.delete(userId);
    } else {
      // Unsubscribe from specific types
      alertTypes.forEach(type => userSubs.delete(type));
    }
    
    const ws = this.clients.get(userId);
    if (ws) {
      ws.send(JSON.stringify({
        type: 'unsubscribed',
        userId,
        alertTypes,
        timestamp: new Date().toISOString()
      }));
    }
  }

  /**
   * Send alert history to client
   */
  sendAlertHistory(ws, userId) {
    const history = this.alertHistory.get(userId) || [];
    ws.send(JSON.stringify({
      type: 'alert_history',
      alerts: history.slice(-50), // Last 50 alerts
      count: history.length,
      timestamp: new Date().toISOString()
    }));
  }

  /**
   * Broadcast alert to subscribed users
   */
  broadcastAlert(alert) {
    const { type, userId, location, severity, message, data } = alert;
    
    // If userId specified, send to specific user only
    if (userId) {
      this.sendAlertToUser(userId, alert);
      return;
    }
    
    // Broadcast to all subscribed users
    for (const [uid, ws] of this.clients.entries()) {
      const subs = this.subscriptions.get(uid);
      
      // Check if user is subscribed to this alert type
      if (subs && subs.has(type)) {
        // Check location proximity if alert is location-based
        if (location && ws.location) {
          const distance = this.calculateDistance(location, ws.location);
          if (distance > 10000) continue; // Skip if >10km away
        }
        
        this.sendAlertToUser(uid, alert);
      }
    }
    
    console.log(`📢 Alert broadcast: ${type} - ${message}`);
  }

  /**
   * Send alert to specific user
   */
  sendAlertToUser(userId, alert) {
    const ws = this.clients.get(userId);
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    
    const alertMessage = {
      type: 'alert',
      alert: {
        ...alert,
        id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString()
      }
    };
    
    ws.send(JSON.stringify(alertMessage));
    
    // Store in history
    if (!this.alertHistory.has(userId)) {
      this.alertHistory.set(userId, []);
    }
    this.alertHistory.get(userId).push(alertMessage.alert);
    
    // Keep only last 100 alerts per user
    const history = this.alertHistory.get(userId);
    if (history.length > 100) {
      this.alertHistory.set(userId, history.slice(-100));
    }
  }

  /**
   * Calculate distance between two coordinates (Haversine formula)
   */
  calculateDistance(loc1, loc2) {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = loc1.lat * Math.PI / 180;
    const φ2 = loc2.lat * Math.PI / 180;
    const Δφ = (loc2.lat - loc1.lat) * Math.PI / 180;
    const Δλ = (loc2.lon - loc1.lon) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // Distance in meters
  }

  /**
   * Get service statistics
   */
  getStats() {
    return {
      connected_clients: this.clients.size,
      total_subscriptions: Array.from(this.subscriptions.values())
        .reduce((sum, subs) => sum + subs.size, 0),
      alert_types: this.getUniqueAlertTypes(),
      total_alerts_sent: Array.from(this.alertHistory.values())
        .reduce((sum, history) => sum + history.length, 0)
    };
  }

  /**
   * Get unique alert types across all subscriptions
   */
  getUniqueAlertTypes() {
    const types = new Set();
    for (const subs of this.subscriptions.values()) {
      for (const type of subs) {
        types.add(type);
      }
    }
    return Array.from(types);
  }
}

// Singleton instance
const alertService = new AlertService();

/**
 * Alert type constants
 */
const AlertTypes = {
  SAFETY_CHANGE: 'safety_change',
  PRICE_DROP: 'price_drop',
  PRICE_SURGE: 'price_surge',
  WEATHER_WARNING: 'weather_warning',
  EMERGENCY: 'emergency',
  CROWD_HIGH: 'crowd_high',
  TRAFFIC_HEAVY: 'traffic_heavy',
  AIR_QUALITY: 'air_quality',
  INCIDENT: 'incident'
};

/**
 * Alert severity levels
 */
const AlertSeverity = {
  INFO: 'info',
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

module.exports = {
  alertService,
  AlertTypes,
  AlertSeverity
};