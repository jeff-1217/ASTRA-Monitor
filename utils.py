import sqlite3
import json
from datetime import datetime

def init_db(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS threats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        threat_type TEXT NOT NULL,
        severity TEXT NOT NULL,
        source_ip TEXT,
        details TEXT
    )
    ''')
    
    conn.commit()
    conn.close()

def log_threat(threat_data, db_path='threats.db'):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute('''
    INSERT INTO threats (timestamp, threat_type, severity, source_ip, details)
    VALUES (?, ?, ?, ?, ?)
    ''', (
        datetime.now().isoformat(),
        threat_data.get('type', 'unknown'),
        threat_data.get('severity', 'medium'),
        threat_data.get('source_ip', ''),
        json.dumps(threat_data)
    ))
    
    conn.commit()
    conn.close()