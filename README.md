# ASTRA Monitor (AI-based Security Threat Recognition and Analysis)

## Project Overview
ASTRA Monitor is a **Next-Gen SIEM & Threat Intelligence Dashboard** designed to simulate a modern Security Operations Center (SOC) environment. It provides real-time visualization of network traffic, automated threat detection, and incident response workflows.

![Dashboard Preview](dashboard_preview.png)

## Key Features (SOC Analyst Skills Demonstrated)

### 1. Threat Detection & Triage 🛡️
- **Real-Time Stream**: Monitors simulated network traffic for anomalies.
- **Severity Classification**: Automatically categorizes threats as `Critical`, `High`, `Medium`, or `Low`.
- **Alert Lifecycle**: Tracks incidents from `New` → `In Progress` → `Closed`, mirroring real-world ticket systems.

### 2. Threat Intelligence Integration 🧠
- **MITRE ATT&CK Mapping**: Every alert is tagged with specific techniques (e.g., **T1110 Brute Force**, **T1046 Port Scan**) to provide context on adversary behavior.
- **Enrichment**: Alerts are enriched with:
    - **Abuse Confidence Scores**
    - **ISP & Geolocation Data**
    - **Source IP Reputation**

### 3. Automated Incident Response (SOAR) ⚡
- **Playbook Simulation**: Demonstrates automated actions such as:
    - **Blocking** malicious IPs at the firewall level.
    - **Escalating** critical alerts to Tier 2 analysts.
    - **Quarantining** compromised endpoints.

### 4. Data Visualization & Analytics 📊
- **Traffic Analysis**: Visualizes packet rates and volume trends.
- **Threat Radar**: Displays the distribution of attack types.
- **Network Topology**: 3D globe visualization of threat origins.

## Technical Stack
- **Backend**: Python (Flask, Gevent), Socket.IO for real-time WebSockets.
- **Frontend**: HTML5, CSS3 (Glassmorphism), JavaScript (Chart.js, Leaflet).
- **Data Engineering**: Custom Mock Data Generator with realistic attack patterns.

## How to Run
1.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
2.  Start the server:
    ```bash
    python3 app.py
    ```
3.  Access the dashboard at `http://localhost:5020`.

---
*This project was built to demonstrate proficiency in SOC workflows, full-stack development for security tools, and understanding of the cyber kill chain.*
