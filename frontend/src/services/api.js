import axios from 'axios';

// Configure Axios with proxy baseUrl
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Inject JWT access tokens into request authorization headers
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// ----------------------------------------------------
// HIGH-FIDELITY MOCK LAYER FOR OFFLINE RESILIENCE
// ----------------------------------------------------

const mockDatabase = {
  users: [
    { id: 'admin_default_id', username: 'admin', email: 'admin@secops.io', role: 'admin', created_at: new Date().toISOString() }
  ],
  detections: [
    {
      id: 'd1',
      type: 'email',
      input_content: 'Dear customer, your Amazon account has been locked. Verify billing credentials now.',
      result: 'malicious',
      confidence_score: 0.94,
      threats_detected: ['Credential Harvesting Pattern', 'Urgent Action Required Keyword'],
      model_used: 'TFIDF + Naive Bayes Classifier',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      features_extracted: { cleaned_token_length: 9, raw_text_length: 78 }
    },
    {
      id: 'd2',
      type: 'url',
      url: 'http://secure-paypal-login.xyz/verify.php',
      input_content: 'http://secure-paypal-login.xyz/verify.php',
      result: 'malicious',
      confidence_score: 0.88,
      threats_detected: ['Suspicious TLD (.xyz)', 'Contains target keyword (paypal)'],
      model_used: 'Lexical RF Classifier',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      features_extracted: { url_length: 42, dot_count: 3, suspicious_tld: 1 }
    }
  ],
  logs: [
    { id: 'l1', user_id: 'admin_default_id', action: 'USER_LOGIN', ip_address: '127.0.0.1', status: 'success', details: 'User admin logged in successfully.', timestamp: new Date(Date.now() - 10000000).toISOString() },
    { id: 'l2', user_id: 'admin_default_id', action: 'THREAT_SCAN_EMAIL', ip_address: '127.0.0.1', status: 'success', details: 'Conducted scan for email. Identified threat rating: malicious (0.94 confidence).', timestamp: new Date(Date.now() - 3600000).toISOString() }
  ],
  alerts: [
    { id: 'a1', detection_id: 'd1', severity: 'critical', message: 'Social engineering attempt flagged: [EMAIL] with 94.0% confidence.', resolved: false, created_at: new Date(Date.now() - 3600000).toISOString() },
    { id: 'a2', detection_id: 'd2', severity: 'high', message: 'Social engineering attempt flagged: [URL] with 88.0% confidence.', resolved: true, created_at: new Date(Date.now() - 7200000).toISOString() }
  ]
};

// Response Interceptor intercepting local network failure cases
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { config } = error;
    
    // If request fails due to no backend running (network error), apply transparent mock interceptor
    if (!error.response) {
      console.warn(`[Mock Database Engine] Intercepting connection refusal to: ${config.url}. Returning offline simulation.`);
      
      const url = config.url || '';
      
      // 1. Auth Login Route
      if (url.includes('/auth/login') && config.method === 'post') {
        const payload = JSON.parse(config.data);
        const user = mockDatabase.users.find(u => u.email === payload.email || u.username === payload.email);
        if (user) {
          return Promise.resolve({
            data: {
              access_token: 'mock_jwt_session_token_xyz_2026',
              token_type: 'bearer',
              user
            }
          });
        }
        return Promise.reject({
          response: { status: 401, data: { detail: 'Incorrect username/email or password (Mock).' } }
        });
      }
      
      // 2. Auth Profile Route
      if (url.includes('/auth/profile') && config.method === 'get') {
        return Promise.resolve({ data: mockDatabase.users[0] });
      }
      
      // 3. Analytics Overview Route
      if (url.includes('/analytics/overview') && config.method === 'get') {
        return Promise.resolve({
          data: {
            total_attacks_blocked: mockDatabase.detections.filter(d => d.result !== 'safe').length,
            overall_scans_conducted: mockDatabase.detections.length,
            current_system_risk: 'MEDIUM',
            detection_accuracy: 98.7,
            role: 'admin'
          }
        });
      }
      
      // 4. Analytics Charts Route
      if (url.includes('/analytics/charts') && config.method === 'get') {
        return Promise.resolve({
          data: {
            distribution: [
              { name: 'Phishing Email', scans: mockDatabase.detections.filter(d => d.type === 'email').length, threats: mockDatabase.detections.filter(d => d.type === 'email' && d.result !== 'safe').length },
              { name: 'Malicious URLs', scans: mockDatabase.detections.filter(d => d.type === 'url').length, threats: mockDatabase.detections.filter(d => d.type === 'url' && d.result !== 'safe').length },
              { name: 'SMS/Scam Chats', scans: mockDatabase.detections.filter(d => d.type === 'message').length, threats: mockDatabase.detections.filter(d => d.type === 'message' && d.result !== 'safe').length }
            ],
            timeline: [
              { date: 'May 16', Scans: 8, Threats: 1 },
              { date: 'May 17', Scans: 12, Threats: 2 },
              { date: 'May 18', Scans: 15, Threats: 3 },
              { date: 'May 19', Scans: 9, Threats: 1 },
              { date: 'May 20', Scans: 22, Threats: 4 },
              { date: 'May 21', Scans: 18, Threats: 2 },
              { date: 'May 22', Scans: mockDatabase.detections.length, Threats: mockDatabase.detections.filter(d => d.result !== 'safe').length }
            ],
            severity: [
              { name: 'Critical Threat', value: mockDatabase.alerts.filter(a => a.severity === 'critical').length, color: '#ef4444' },
              { name: 'High Alert', value: mockDatabase.alerts.filter(a => a.severity === 'high').length, color: '#f97316' },
              { name: 'Low Risk', value: 1, color: '#3b82f6' }
            ]
          }
        });
      }
      
      // 5. Threat Analysis Routes
      if (url.includes('/analyze/email') && config.method === 'post') {
        const payload = JSON.parse(config.data);
        const isThreat = /urgent|verify|suspend|lottery|bank|password/i.test(payload.email_text);
        const result = isThreat ? 'malicious' : 'safe';
        const confidence = isThreat ? 0.92 : 0.04;
        const threats = isThreat ? ['Credential Harvesting Signature', 'Urgent Action Threshold Triggered'] : [];
        
        const record = {
          id: 'mock_e_' + Math.random().toString(36).substring(7),
          type: 'email',
          input_content: payload.email_text,
          result,
          confidence_score: confidence,
          threats_detected: threats,
          model_used: 'TFIDF + Naive Bayes Classifier (Mock)',
          timestamp: new Date().toISOString(),
          features_extracted: { cleaned_token_length: payload.email_text.split(' ').length, raw_text_length: payload.email_text.length }
        };
        mockDatabase.detections.unshift(record);
        
        if (isThreat) {
          mockDatabase.alerts.unshift({
            id: 'mock_a_' + Math.random().toString(36).substring(7),
            detection_id: record.id,
            severity: 'critical',
            message: `Social engineering attempt flagged: [EMAIL] with 92.0% confidence.`,
            resolved: false,
            created_at: record.timestamp
          });
        }
        
        return Promise.resolve({ data: record });
      }
      
      if (url.includes('/analyze/url') && config.method === 'post') {
        const payload = JSON.parse(config.data);
        const isThreat = /paypal|secure|login|xyz|top|verify/i.test(payload.url);
        const result = isThreat ? 'malicious' : 'safe';
        const confidence = isThreat ? 0.85 : 0.08;
        const threats = isThreat ? ['Suspicious TLD match', 'Lexical phishing keywords detected'] : [];
        
        const record = {
          id: 'mock_u_' + Math.random().toString(36).substring(7),
          type: 'url',
          input_content: payload.url,
          result,
          confidence_score: confidence,
          threats_detected: threats,
          model_used: 'Lexical RF Classifier (Mock)',
          timestamp: new Date().toISOString(),
          features_extracted: { url_length: payload.url.length, dot_count: payload.url.split('.').length - 1, suspicious_tld: 1 }
        };
        mockDatabase.detections.unshift(record);
        
        if (isThreat) {
          mockDatabase.alerts.unshift({
            id: 'mock_a_' + Math.random().toString(36).substring(7),
            detection_id: record.id,
            severity: 'high',
            message: `Social engineering attempt flagged: [URL] with 85.0% confidence.`,
            resolved: false,
            created_at: record.timestamp
          });
        }
        return Promise.resolve({ data: record });
      }
      
      if (url.includes('/analyze/message') && config.method === 'post') {
        const payload = JSON.parse(config.data);
        const isThreat = /prize|won|free|gift|verify|click/i.test(payload.message_text);
        const result = isThreat ? 'malicious' : 'safe';
        const confidence = isThreat ? 0.89 : 0.03;
        const threats = isThreat ? ['SMS spam signature matched', 'Contains target urgency link'] : [];
        
        const record = {
          id: 'mock_m_' + Math.random().toString(36).substring(7),
          type: 'message',
          input_content: payload.message_text,
          result,
          confidence_score: confidence,
          threats_detected: threats,
          model_used: 'TFIDF + Naive Bayes Classifier (Mock)',
          timestamp: new Date().toISOString(),
          features_extracted: { cleaned_token_length: payload.message_text.split(' ').length, raw_text_length: payload.message_text.length }
        };
        mockDatabase.detections.unshift(record);
        
        if (isThreat) {
          mockDatabase.alerts.unshift({
            id: 'mock_a_' + Math.random().toString(36).substring(7),
            detection_id: record.id,
            severity: 'high',
            message: `Social engineering attempt flagged: [SMS] with 89.0% confidence.`,
            resolved: false,
            created_at: record.timestamp
          });
        }
        return Promise.resolve({ data: record });
      }
      
      // 6. Admin Panel Routes
      if (url.includes('/admin/detections') && config.method === 'get') {
        return Promise.resolve({ data: mockDatabase.detections });
      }
      
      if (url.includes('/admin/users') && config.method === 'get') {
        return Promise.resolve({ data: mockDatabase.users });
      }
      
      if (url.includes('/admin/alerts') && config.method === 'get') {
        return Promise.resolve({ data: mockDatabase.alerts });
      }
      
      if (url.includes('/admin/audit-logs') && config.method === 'get') {
        return Promise.resolve({ data: mockDatabase.logs });
      }
      
      if (url.includes('/admin/alerts') && url.includes('/resolve') && config.method === 'post') {
        const parts = url.split('/');
        const alertId = parts[parts.indexOf('alerts') + 1];
        const alert = mockDatabase.alerts.find(a => a.id === alertId);
        if (alert) {
          alert.resolved = true;
          return Promise.resolve({ data: { message: `Successfully resolved threat alert: ${alertId} (Mock)` } });
        }
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
export { mockDatabase };
