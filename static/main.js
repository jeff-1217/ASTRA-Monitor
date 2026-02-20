// Initialize Socket.IO connection
const socket = io('http://localhost:5020');

// System Control Functions
function startMonitoring() {
    fetch('/api/control', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'start' })
    })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'monitoring_started') {
                document.getElementById('statusText').textContent = 'Active';
                document.getElementById('systemStatus').className = 'status-indicator status-active pulse';
                addConsoleMessage('Monitoring activated');
            }
        });
}

function stopMonitoring() {
    fetch('/api/control', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'stop' })
    })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'monitoring_stopped') {
                document.getElementById('statusText').textContent = 'Inactive';
                document.getElementById('systemStatus').className = 'status-indicator status-inactive';
                addConsoleMessage('Monitoring deactivated', 'warning');
            }
        });
}

// Socket.IO Event Handlers
socket.on('threat_update', (threat) => {
    updateThreatTable(threat);
    if (typeof updateThreatRadar === 'function') updateThreatRadar(threat);
});

socket.on('stats_update', (stats) => {
    document.getElementById('threatCount').textContent = stats.threat_count;
    document.getElementById('trafficVolume').textContent = stats.traffic_volume.toLocaleString();
    document.getElementById('packetRate').textContent = stats.packet_rate;
    document.getElementById('aiConfidence').textContent = `${stats.ai_confidence}%`;
    document.getElementById('aiConfidenceBar').style.width = `${stats.ai_confidence}%`;
    document.getElementById('deviceCount').textContent = stats.active_devices;

    // Update trend indicators
    updateTrendIndicator('threatTrend', stats.threat_count, 150);
    updateTrendIndicator('trafficTrend', stats.traffic_volume, 50000);
    updateTrendIndicator('deviceTrend', stats.active_devices, 100);

    updateTopTalkers();
});

// Helper Functions
function updateTrendIndicator(elementId, currentValue, maxValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    const percentage = Math.min(100, (currentValue / maxValue) * 100);
    element.style.width = `${percentage}%`;

    // Update trend text
    const trendText = document.getElementById(`${elementId}Text`);
    if (trendText) {
        const randomTrend = (Math.random() * 10 - 5).toFixed(1);
        trendText.textContent = `${randomTrend}%`;
    }
}

// Initialize event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Control buttons
    document.getElementById('activateBtn').addEventListener('click', startMonitoring);
    document.getElementById('deactivateBtn').addEventListener('click', stopMonitoring);

    // Initialize components
    setTimeout(() => {
        if (typeof initNetworkGlobe === 'function') initNetworkGlobe();
        if (typeof initThreatRadar === 'function') initThreatRadar();
        if (typeof initCharts === 'function') initCharts();

        updateTopTalkers();
        initThreatTable();
        startMonitoring();
        setupThreatLogPopups();
        initConsole();
        setupSocketListeners();
    }, 500);
});

function updateThreatRadar(threat) {
    const radar = document.getElementById('threatRadar');
    if (radar) {
        // Implementation depends on chart library, but for now we just log
        // console.log('Radar update:', threat);
    }
}

function initThreatTable() {
    const table = document.getElementById('threatTable');
    if (!table) return;

    // Add some mock data
    table.innerHTML = `
        <tr>
            <td>${new Date().toLocaleTimeString()}</td>
            <td><small class="text-muted">THR-10234</small></td>
            <td>
                <div class="fw-bold">DDoS</div>
                <small class="text-muted" style="font-size: 0.7em">T1499</small>
            </td>
            <td>192.168.1.15</td>
            <td><span class="badge bg-danger">Critical</span></td>
            <td><span class="badge bg-danger">New</span></td>
            <td><small>Blocked</small></td>
            <td>
                <button class="btn btn-sm btn-outline-info" onclick="showThreatDetails('THR-10234')">
                    <i class="fas fa-search"></i>
                </button>
            </td>
        </tr>
        <tr>
            <td>${new Date().toLocaleTimeString()}</td>
            <td><small class="text-muted">THR-10235</small></td>
            <td>
                <div class="fw-bold">Port Scan</div>
                <small class="text-muted" style="font-size: 0.7em">T1046</small>
            </td>
            <td>10.0.0.25</td>
            <td><span class="badge bg-warning">Medium</span></td>
            <td><span class="badge bg-warning text-dark">In Progress</span></td>
            <td><small>Monitor</small></td>
            <td>
                <button class="btn btn-sm btn-outline-info" onclick="showThreatDetails('THR-10235')">
                    <i class="fas fa-search"></i>
                </button>
            </td>
        </tr>
    `;
}

function updateTopTalkers() {
    const container = document.getElementById('topTalkers');
    if (!container) return;

    const talkers = [
        { ip: '192.168.1.10', traffic: '45 MB', alerts: 3 },
        { ip: '10.0.0.15', traffic: '32 MB', alerts: 1 },
        { ip: '172.16.0.5', traffic: '28 MB', alerts: 0 }
    ];

    container.innerHTML = talkers.map(talker => `
        <div class="list-group-item d-flex justify-content-between align-items-center">
            <div>
                <i class="fas fa-desktop me-2"></i>
                <strong>${talker.ip}</strong>
            </div>
            <div>
                <span class="badge bg-info me-2">${talker.traffic}</span>
                ${talker.alerts > 0 ?
            `<span class="badge bg-danger">${talker.alerts} alerts</span>` :
            '<span class="badge bg-success">Clean</span>'
        }
            </div>
        </div>
    `).join('');
}

// Store threat history
window.allThreats = [];

// Update threat table
function updateThreatTable(threat) {
    if (!window.allThreats) window.allThreats = [];
    window.allThreats.unshift(threat);
    // Keep only the last 50 threats to prevent performance issues
    if (window.allThreats.length > 50) window.allThreats.pop();
    renderThreatTable(window.allThreats);
}

// Render threat table
function renderThreatTable(threats) {
    const table = document.getElementById('threatTable');
    if (!table) return;
    if (!threats.length) {
        table.innerHTML = `<tr><td colspan="8" class="text-center text-muted">No threats detected yet</td></tr>`;
        return;
    }
    table.innerHTML = threats.map(threat => {
        let badgeClass = 'bg-secondary';
        if (threat.severity === 'critical') badgeClass = 'bg-danger';
        else if (threat.severity === 'high') badgeClass = 'bg-warning';
        else if (threat.severity === 'medium') badgeClass = 'bg-info';
        else if (threat.severity === 'low') badgeClass = 'bg-success';

        let statusClass = 'bg-secondary';
        if (threat.lifecycle === 'New') statusClass = 'bg-danger';
        else if (threat.lifecycle === 'In Progress') statusClass = 'bg-warning text-dark';
        else if (threat.lifecycle === 'Closed') statusClass = 'bg-success';

        return `
            <tr>
                <td>${new Date(threat.timestamp || Date.now()).toLocaleTimeString()}</td>
                <td><small class="text-muted">${threat.id || 'N/A'}</small></td>
                <td>
                    <div class="fw-bold">${threat.type || 'Unknown'}</div>
                    <small class="text-muted" style="font-size: 0.7em">${threat.mitre || ''}</small>
                </td>
                <td>${threat.source_ip || 'N/A'}</td>
                <td><span class="badge ${badgeClass}">${threat.severity}</span></td>
                <td><span class="badge ${statusClass}">${threat.lifecycle || 'New'}</span></td>
                <td><small>${threat.response_action || 'Pending'}</small></td>
                <td>
                    <button class="btn btn-sm btn-outline-info" onclick="showThreatDetails('${threat.id}')">
                        <i class="fas fa-search"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

// Show details modal
window.showThreatDetails = function (threatId) {
    // If ID is generic mock ID, ignore or handle gracefully
    if (threatId === 'THR-10234' || threatId === 'THR-10235') {
        const mockThreat = {
            id: threatId,
            type: threatId === 'THR-10234' ? 'DDoS' : 'Port Scan',
            severity: threatId === 'THR-10234' ? 'critical' : 'medium',
            timestamp: new Date().toISOString(),
            rule_name: 'MOCK-RULE-01',
            mitre: threatId === 'THR-10234' ? 'T1499' : 'T1046',
            confidence: 95,
            source_ip: '192.168.1.15',
            lifecycle: 'New',
            response_action: 'Blocked',
            enrichment: { country: 'US', abuse_score: 80, reputation: 'Malicious' }
        };
        // Populate with mock data for demo purposes if clicked before real data arrives
        // ... existing popuplating logic ...
        // Actually let's just push this mock threat to window.allThreats so the find works
        if (!window.allThreats.find(t => t.id === threatId)) {
            window.allThreats.push(mockThreat);
        }
    }

    const threat = window.allThreats.find(t => t.id === threatId);
    if (!threat) return;

    document.getElementById('td-id').textContent = threat.id;
    document.getElementById('td-type').textContent = threat.type;
    document.getElementById('td-severity').textContent = threat.severity.toUpperCase();
    document.getElementById('td-time').textContent = new Date(threat.timestamp).toLocaleString();

    document.getElementById('td-rule').textContent = threat.rule_name || 'N/A';
    document.getElementById('td-mitre').textContent = threat.mitre || 'N/A';
    document.getElementById('td-confidence').textContent = (threat.confidence || 0) + '%';

    if (threat.enrichment) {
        document.getElementById('td-source').textContent = threat.source_ip;
        document.getElementById('td-location').textContent = threat.enrichment.country || 'Unknown';
        document.getElementById('td-score').textContent = threat.enrichment.abuse_score || '0';
        document.getElementById('td-reputation').textContent = threat.enrichment.reputation || 'Unknown';

        const repEl = document.getElementById('td-reputation');
        repEl.className = 'badge ' + (
            threat.enrichment.reputation === 'Malicious' ? 'bg-danger' :
                threat.enrichment.reputation === 'Suspicious' ? 'bg-warning text-dark' : 'bg-success'
        );
    }

    document.getElementById('td-action').textContent = threat.response_action || 'Pending';
    document.getElementById('td-action').className = 'badge rounded-pill ' + (
        threat.response_action === 'Blocked' ? 'bg-danger' :
            threat.response_action === 'Escalated' ? 'bg-warning text-dark' : 'bg-info'
    );
    document.getElementById('td-status').textContent = threat.lifecycle || 'New';

    const modal = new bootstrap.Modal(document.getElementById('threatDetailsModal'));
    modal.show();
};

// Console logger
function addConsoleMessage(message, type = 'info') {
    const consoleElement = document.getElementById('aiConsole');
    if (!consoleElement) return;
    const colors = {
        info: 'text-primary',
        warning: 'text-warning',
        error: 'text-danger',
        success: 'text-success',
        system: 'text-muted'
    };
    const messageElement = document.createElement('div');
    messageElement.className = `console-message ${colors[type] || colors.info}`;
    messageElement.innerHTML = `> ${new Date().toLocaleTimeString()}: ${message}`;
    consoleElement.appendChild(messageElement);
    consoleElement.scrollTop = consoleElement.scrollHeight;
}

function initConsole() {
    addConsoleMessage('Initializing AI threat detection system...', 'system');
    addConsoleMessage('Loading neural network models...', 'system');
}

function setupSocketListeners() {
    // const socket exists globally
    // Listeners are added at the top
}

function showThreatLogsModal(severity) {
    // Implementation ... 
    const modalBody = document.getElementById('threatLogsModalBody');
    const modalTitle = document.getElementById('threatLogsModalLabel');
    if (!modalBody || !modalTitle) return;
    const norm = s => String(s || '').trim().toLowerCase();
    const filtered = window.allThreats.filter(t => norm(t.severity) === norm(severity));
    modalTitle.textContent = `${severity.charAt(0).toUpperCase() + severity.slice(1)} Threat Logs`;
    if (!filtered.length) {
        modalBody.innerHTML = `<div class="text-center text-muted">No ${severity} threats found.</div>`;
    } else {
        modalBody.innerHTML = `
            <table class="table table-dark table-striped">
                <thead>
                    <tr>
                        <th>Time</th>
                        <th>Type</th>
                        <th>Source IP</th>
                        <th>Severity</th>
                        <th>Confidence</th>
                    </tr>
                </thead>
                <tbody>
                    ${filtered.map(threat => `
                        <tr>
                            <td>${new Date(threat.timestamp || Date.now()).toLocaleTimeString()}</td>
                            <td>${threat.type || 'Unknown'}</td>
                            <td>${threat.source_ip || 'N/A'}</td>
                            <td>${threat.severity}</td>
                            <td>${threat.confidence || '0'}%</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
    const modal = new bootstrap.Modal(document.getElementById('threatLogsModal'));
    modal.show();
}

function setupThreatLogPopups() {
    const btnCritical = document.getElementById('filterCritical');
    const btnHigh = document.getElementById('filterHigh');
    const btnMedium = document.getElementById('filterMedium');
    const btnLow = document.getElementById('filterLow');
    if (btnCritical) btnCritical.onclick = () => showThreatLogsModal('critical');
    if (btnHigh) btnHigh.onclick = () => showThreatLogsModal('high');
    if (btnMedium) btnMedium.onclick = () => showThreatLogsModal('medium');
    if (btnLow) btnLow.onclick = () => showThreatLogsModal('low');
}