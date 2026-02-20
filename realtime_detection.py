import numpy as np
from datetime import datetime
from trainmodel import CyberThreatTrainer

class AIThreatDetector:
    def __init__(self):
        self.models = CyberThreatTrainer()
        self.models.load_models()
        self.threat_history = []
        
    def process_packet(self, packet):
        """Convert raw packet to features"""
        features = self._extract_features(packet)
        features_scaled = self.models.scaler.transform([features])
        
        return self._detect_threat(features_scaled, packet)

    def _extract_features(self, packet):
        """Convert packet data to model features"""
        # Implement your feature extraction logic here
        # Example for NSL-KDD features:
        return np.array([
            packet.get('duration', 0),
            self._map_protocol(packet.get('protocol', 'tcp')),
            # Add all other features from self.models.feature_names
            # ... (implement proper feature extraction)
            0  # dummy value for demonstration
        ])

    def _detect_threat(self, features, packet):
        """Run AI detection pipeline"""
        # 1. Anomaly detection
        anomaly_score = self.models.anomaly_model.decision_function(features)[0]
        is_anomaly = anomaly_score < 0
        
        threat = {
            'timestamp': datetime.now().isoformat(),
            'source_ip': packet.get('src_ip', 'unknown'),
            'destination_ip': packet.get('dst_ip', 'unknown'),
            'anomaly_score': float(anomaly_score),
            'is_anomaly': bool(is_anomaly),
            'threat_type': 'normal',
            'confidence': 0.0
        }
        
        # 2. Threat classification
        if is_anomaly:
            threat_pred = self.models.threat_classifier.predict(features)[0]
            threat_proba = self.models.threat_classifier.predict_proba(features).max()
            
            threat.update({
                'threat_type': self.models.label_encoder.inverse_transform([threat_pred])[0],
                'confidence': float(threat_proba),
                'severity': self._get_severity(threat_pred, anomaly_score)
            })
            
            self.threat_history.append(threat)
        
        return threat

    def _get_severity(self, threat_type, anomaly_score):
        """Determine threat severity level"""
        if threat_type == 'dos':
            return 'critical' if abs(anomaly_score) > 0.5 else 'high'
        elif threat_type in ['u2r', 'r2l']:
            return 'high'
        else:
            return 'medium'

    def _map_protocol(self, protocol):
        """Map protocol to numerical value"""
        protocol = protocol.lower()
        return 0 if protocol == 'tcp' else 1 if protocol == 'udp' else 2