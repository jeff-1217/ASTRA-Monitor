from gevent import monkey
monkey.patch_all()

from flask import Flask, render_template, request, jsonify
from flask_socketio import SocketIO, emit
from datetime import datetime
import random
import threading
import time


app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key'
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='gevent')

class DataGenerator:
    def __init__(self):
        self.is_running = False
        self.thread = None
        
    def generate_threat_data(self):
        threat_configs = [
            {'type': 'DDoS', 'mitre': 'T1499', 'severity': 'critical', 'rule': 'NET-FLOOD-01'},
            {'type': 'Port Scan', 'mitre': 'T1046', 'severity': 'medium', 'rule': 'NET-SCAN-02'},
            {'type': 'Brute Force', 'mitre': 'T1110', 'severity': 'high', 'rule': 'AUTH-FAIL-05'},
            {'type': 'Malware-C2', 'mitre': 'T1071', 'severity': 'critical', 'rule': 'MAL-C2-DNS'},
            {'type': 'Phishing', 'mitre': 'T1566', 'severity': 'high', 'rule': 'EMAIL-PHISH-01'},
            {'type': 'SQL Injection', 'mitre': 'T1190', 'severity': 'high', 'rule': 'WEB-SQLI-03'},
            {'type': 'Privilege Escalation', 'mitre': 'T1068', 'severity': 'critical', 'rule': 'SYS-PRIV-01'}
        ]
        
        lifecycles = ['New', 'In Progress', 'Analyst Investigating', 'Closed', 'False Positive']
        responses = ['Blocked', 'Quarantined', 'Monitor', 'Escalated']
        countries = ['US', 'CN', 'RU', 'BR', 'DE', 'IN', 'KP']
        
        while self.is_running:
            if random.random() > 0.6:  
                config = random.choice(threat_configs)
                lifecycle_state = random.choice(lifecycles)
                
                if config['severity'] == 'critical':
                    response_action = random.choice(['Blocked', 'Escalated'])
                else:
                    response_action = random.choice(responses)

                threat = {
                    'id': f"THR-{random.randint(10000, 99999)}",
                    'timestamp': datetime.now().isoformat(),
                    'type': config['type'],
                    'mitre': config['mitre'],
                    'rule_name': config['rule'],
                    'source_ip': f"{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}",
                    'destination_ip': f"10.0.{random.randint(1,20)}.{random.randint(1,255)}",
                    'severity': config['severity'],
                    'confidence': random.randint(70, 99),
                    'packets': random.randint(10, 5000),
                    'lifecycle': lifecycle_state,
                    'response_action': response_action,
                    'enrichment': {
                        'abuse_score': random.randint(0, 100),
                        'country': random.choice(countries),
                        'isp': f"ISP-{random.randint(100, 999)}",
                        'reputation': random.choice(['Malicious', 'Suspicious', 'Clean', 'Unknown'])
                    }
                }
                socketio.emit('threat_update', threat)
            
            # Send stats every 2 seconds
            stats = {
                'threat_count': random.randint(12, 150),
                'traffic_volume': random.randint(5000, 50000),
                'packet_rate': random.randint(150, 2500),
                'ai_confidence': random.randint(92, 99),
                'active_devices': random.randint(20, 100)
            }
            socketio.emit('stats_update', stats)
            
            time.sleep(2)

data_gen = DataGenerator()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/control', methods=['POST'])
def control():
    action = request.json.get('action')
    
    if action == 'start':
        if not data_gen.is_running:
            data_gen.is_running = True
            data_gen.thread = threading.Thread(target=data_gen.generate_threat_data)
            data_gen.thread.daemon = True
            data_gen.thread.start()
            return jsonify({'status': 'monitoring_started'})
        
    elif action == 'stop':
        data_gen.is_running = False
        if data_gen.thread:
            data_gen.thread.join()
        return jsonify({'status': 'monitoring_stopped'})
    
    return jsonify({'status': 'invalid_action'})

@socketio.on('connect')
def handle_connect():
    print('Client connected')
    emit('connection_response', {'data': 'Connected to threat monitoring system'})

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

if __name__ == '__main__':
    print("🚀 ASTRA Monitor server is starting on http://localhost:5020 ...")
    socketio.run(app, host='0.0.0.0', port=5020,)