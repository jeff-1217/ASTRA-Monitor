// Initialize 3D Network Globe
function initNetworkGlobe() {
    const container = document.getElementById('networkGlobe');
    if (!container) {
        console.error('Network globe container not found');
        return;
    }
    
    // Clear previous renderer if it exists
    const existingRenderer = container.querySelector('canvas');
    if (existingRenderer) {
        container.removeChild(existingRenderer);
    }
    
    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    
    // Camera
    const camera = new THREE.PerspectiveCamera(
        75, 
        container.clientWidth / container.clientHeight, 
        0.1, 
        1000
    );
    camera.position.z = 10; // Zoom in for a larger globe
    
    // Renderer
    const renderer = new THREE.WebGLRenderer({ 
        antialias: true,
        alpha: true
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);
    
    // Add glow effect
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x00f7ff,
        transparent: true,
        opacity: 0.2
    });
    // Create globe
    const geometry = new THREE.SphereGeometry(5, 32, 32);
    const material = new THREE.MeshBasicMaterial({ 
        color: 0x00aaff,
        wireframe: true,
        transparent: true,
        opacity: 0.3
    });
    const globe = new THREE.Mesh(geometry, material);
    scene.add(globe);
    // Add glow sphere
    const glowGeometry = new THREE.SphereGeometry(5.2, 32, 32);
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(glow);
    // Add nodes as glowing points
    const nodePositions = [];
    for (let i = 0; i < 80; i++) {
        const phi = Math.random() * Math.PI * 2;
        const theta = Math.random() * Math.PI;
        const r = 5.5;
        nodePositions.push(
            r * Math.sin(theta) * Math.cos(phi),
            r * Math.sin(theta) * Math.sin(phi),
            r * Math.cos(theta)
        );
    }
    const nodeGeometry = new THREE.BufferGeometry();
    nodeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(nodePositions, 3));
    // Create a circular sprite for points
    function createCircleTexture() {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, size, size);
        // Draw a white circle with soft edges
        const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(0.7, 'rgba(255,255,255,0.5)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.beginPath();
        ctx.arc(size/2, size/2, size/2, 0, 2 * Math.PI);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
        const texture = new THREE.Texture(canvas);
        texture.needsUpdate = true;
        return texture;
    }
    const circleTexture = createCircleTexture();
    const nodeMaterial = new THREE.PointsMaterial({
        color: 0x00aaff,
        size: 0.25,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        map: circleTexture,
        alphaTest: 0.01
    });
    const nodes = new THREE.Points(nodeGeometry, nodeMaterial);
    scene.add(nodes);
    // Add connections (lines)
    const connections = [];
    for (let i = 0; i < 40; i++) {
        const idx1 = Math.floor(Math.random() * (nodePositions.length / 3));
        const idx2 = Math.floor(Math.random() * (nodePositions.length / 3));
        if (idx1 === idx2) continue;
        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x00aaff,
            transparent: true,
            opacity: 0.5
        });
        const lineGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(
                nodePositions[idx1 * 3],
                nodePositions[idx1 * 3 + 1],
                nodePositions[idx1 * 3 + 2]
            ),
            new THREE.Vector3(
                nodePositions[idx2 * 3],
                nodePositions[idx2 * 3 + 1],
                nodePositions[idx2 * 3 + 2]
            )
        ]);
        const line = new THREE.Line(lineGeometry, lineMaterial);
        scene.add(line);
        connections.push(line);
    }
    // Add OrbitControls for interactivity
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = true;
    controls.enablePan = false;
    // Tooltip
    const tooltip = document.createElement('div');
    tooltip.style.position = 'absolute';
    tooltip.style.background = 'rgba(0,0,0,0.8)';
    tooltip.style.color = '#00f7ff';
    tooltip.style.padding = '4px 8px';
    tooltip.style.borderRadius = '4px';
    tooltip.style.pointerEvents = 'none';
    tooltip.style.display = 'none';
    tooltip.style.fontSize = '12px';
    container.appendChild(tooltip);
    // Raycaster for tooltips
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    renderer.domElement.addEventListener('mousemove', (event) => {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(nodes.geometry.attributes.position.array.map(p => new THREE.Vector3(p, 0, 0)));
        if (intersects.length > 0) {
            tooltip.style.display = 'block';
            tooltip.style.left = event.clientX + 10 + 'px';
            tooltip.style.top = event.clientY + 10 + 'px';
            tooltip.innerHTML = 'Node';
        } else {
            tooltip.style.display = 'none';
        }
    });
    // Animate node pulse
    let pulse = 0;
    function animate() {
        pulse += 0.05;
        nodes.geometry.attributes.position.array.forEach((p, i) => {
            const scale = 1 + 0.2 * Math.abs(Math.sin(pulse));
            nodes.geometry.attributes.position.array[i] = p * scale;
        });
        controls.update();
        globe.rotation.y += 0.001;
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();
    // Handle window resize
    function handleResize() {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    }
    window.addEventListener('resize', handleResize);
    
    // Cleanup function
    function cleanup() {
        if (animationId) {
            cancelAnimationFrame(animationId);
        }
        window.removeEventListener('resize', handleResize);
        if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
        }
    }
    
    // Zoom controls
    document.getElementById('zoomInGlobe')?.addEventListener('click', () => {
        camera.position.z = Math.max(5, camera.position.z - 1);
    });
    
    document.getElementById('zoomOutGlobe')?.addEventListener('click', () => {
        camera.position.z = Math.min(30, camera.position.z + 1);
    });
    
    document.getElementById('rotateGlobe')?.addEventListener('click', () => {
        rotateEnabled = !rotateEnabled;
        const btn = document.getElementById('rotateGlobe');
        if (btn) {
            btn.classList.toggle('active');
            btn.innerHTML = rotateEnabled ? 
                '<i class="fas fa-sync-alt"></i> Rotate' : 
                '<i class="fas fa-pause"></i> Paused';
        }
    });
    
    return cleanup;
}

// Enhanced Threat Radar
function initThreatRadar() {
    const canvas = document.getElementById('threatRadar');
    if (!canvas) {
        console.error('Threat radar canvas not found');
        return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        console.error('Could not get 2D context');
        return;
    }
    // Set initial dimensions
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    let animationId = null;
    let sweepAngle = 0;
    let threats = [];
    // Generate some initial threats
    for (let i = 0; i < 7; i++) {
        threats.push({
            angle: Math.random() * Math.PI * 2,
            distance: Math.random(),
            size: 5 + Math.random() * 8,
            critical: i === 0,
            severity: i === 0 ? 'critical' : (Math.random() > 0.7 ? 'high' : 'medium')
        });
    }
    function drawRadar() {
        // Update dimensions if needed
        if (canvas.width !== canvas.offsetWidth || canvas.height !== canvas.offsetHeight) {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 20;
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Draw radar circles
        ctx.strokeStyle = 'rgba(0, 247, 255, 0.3)';
        ctx.lineWidth = 1;
        for (let i = 1; i <= 5; i++) {
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius * i / 5, 0, Math.PI * 2);
            ctx.stroke();
        }
        // Draw radar lines
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 / 8) * i;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(
                centerX + Math.cos(angle) * radius,
                centerY + Math.sin(angle) * radius
            );
            ctx.stroke();
        }
        // Update sweep angle
        sweepAngle = (Date.now() / 400) % (Math.PI * 2);
        // Draw radar sweep
        ctx.save();
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, sweepAngle - 0.1, sweepAngle + 0.1);
        ctx.closePath();
        ctx.fillStyle = 'rgba(0, 247, 255, 0.5)';
        ctx.fill();
        ctx.restore();
        // Draw sweep line
        ctx.strokeStyle = 'rgba(0, 247, 255, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(
            centerX + Math.cos(sweepAngle) * radius,
            centerY + Math.sin(sweepAngle) * radius
        );
        ctx.stroke();
        // Draw threats with animation
        threats.forEach((threat, idx) => {
            // Animate pulse
            const pulse = 0.7 + 0.3 * Math.abs(Math.sin(Date.now() / 400 + idx));
            let color = 'rgba(255, 255, 0, 0.8)'; // medium
            if (threat.severity === 'critical') color = 'rgba(255, 45, 123, 0.9)';
            else if (threat.severity === 'high') color = 'rgba(255, 140, 0, 0.9)';
            ctx.save();
            ctx.globalAlpha = 0.8;
            ctx.beginPath();
            ctx.arc(
                centerX + Math.cos(threat.angle) * radius * threat.distance,
                centerY + Math.sin(threat.angle) * radius * threat.distance,
                threat.size * pulse, 0, Math.PI * 2
            );
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 15;
            ctx.fill();
            ctx.restore();
        });
        animationId = requestAnimationFrame(drawRadar);
    }
    // Start animation
    drawRadar();
    // Cleanup function
    function cleanup() {
        if (animationId) {
            cancelAnimationFrame(animationId);
        }
    }
    // Radar range controls
    document.getElementById('radarRange100')?.addEventListener('click', () => {
        // Optionally update threats or range
    });
    document.getElementById('radarRange500')?.addEventListener('click', () => {
        // Optionally update threats or range
    });
    document.getElementById('radarRangeMax')?.addEventListener('click', () => {
        // Optionally update threats or range
    });
    return cleanup;
}

// Initialize Charts
let threatChart, protocolChart;

function initCharts() {
    // Threat Distribution Chart
    const threatCtx = document.getElementById('threatChart');
    // Chart.js plugin for center label
    const centerLabelPlugin = {
        id: 'centerLabel',
        afterDraw(chart) {
            if (chart.config.type === 'doughnut') {
                const {ctx, chartArea: {left, right, top, bottom, width, height}} = chart;
                ctx.save();
                ctx.font = 'bold 1.3rem Segoe UI, sans-serif';
                ctx.fillStyle = '#33e6ff'; // Softer cyan
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.shadowColor = '#33e6ff';
                ctx.shadowBlur = 4; // Softer glow
                ctx.fillText('Threats', left + width/2, top + height/2);
                ctx.restore();
            }
        }
    };
    if (threatCtx) {
        // Ensure proper dimensions
        threatCtx.style.width = '100%';
        threatCtx.style.height = '100%';
        
        threatChart = new Chart(threatCtx, {
            type: 'doughnut',
            data: {
                labels: ['DDoS', 'Port Scan', 'Brute Force', 'Malware', 'Other'],
                datasets: [{
                    data: [35, 25, 20, 15, 5],
                    backgroundColor: [
                        'rgba(255, 45, 123, 0.8)',
                        'rgba(255, 165, 0, 0.8)',
                        'rgba(0, 247, 255, 0.8)',
                        'rgba(123, 45, 255, 0.8)',
                        'rgba(100, 100, 100, 0.8)'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: 'white',
                            font: {
                                size: 12
                            }
                        }
                    },
                    centerLabel: {}
                },
                cutout: '85%'
            },
            plugins: [centerLabelPlugin]
        });
        window.threatChart = threatChart; // Make global for debugging
    }

    // Protocol Distribution Chart
    const protocolCtx = document.getElementById('protocolChart');
    if (protocolCtx) {
        // Ensure proper dimensions
        protocolCtx.style.width = '100%';
        protocolCtx.style.height = '100%';
        
        protocolChart = new Chart(protocolCtx, {
            type: 'bar',
            data: {
                labels: ['TCP', 'UDP', 'ICMP', 'Other'],
                datasets: [{
                    label: 'Packets',
                    data: [65, 20, 10, 5],
                    backgroundColor: [
                        'rgba(0, 247, 255, 0.8)',
                        'rgba(123, 45, 255, 0.8)',
                        'rgba(255, 165, 0, 0.8)',
                        'rgba(100, 100, 100, 0.8)'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: 'white'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: 'white'
                        }
                    }
                }
            }
        });
    }

    // Chart view controls
    const btnPie = document.getElementById('viewPie');
    const btnBar = document.getElementById('viewBar');
    const btnDonut = document.getElementById('viewDonut');
    const btnLine = document.getElementById('viewLine');
    if (btnPie) {
        btnPie.addEventListener('click', () => {
            if (window.threatChart) {
                window.threatChart.config.type = 'pie';
                updateThreatChart('pie');
            } else {
                console.error('threatChart is undefined when switching to pie');
            }
        });
    } else {
        console.error('Pie view button (#viewPie) not found');
    }
    if (btnBar) {
        btnBar.addEventListener('click', () => {
            if (window.threatChart) {
                window.threatChart.config.type = 'bar';
                updateThreatChart('bar');
            } else {
                console.error('threatChart is undefined when switching to bar');
            }
        });
    } else {
        console.error('Bar view button (#viewBar) not found');
    }
    if (btnDonut) {
        btnDonut.addEventListener('click', () => {
            if (window.threatChart) {
                window.threatChart.config.type = 'doughnut';
                updateThreatChart('doughnut');
            } else {
                console.error('threatChart is undefined when switching to doughnut');
            }
        });
    } else {
        console.error('Donut view button (#viewDonut) not found');
    }
    if (btnLine) {
        btnLine.addEventListener('click', () => {
            if (window.threatChart) {
                window.threatChart.config.type = 'line';
                updateThreatChart('line');
            } else {
                console.error('threatChart is undefined when switching to line');
            }
        });
    } else {
        console.error('Line view button (#viewLine) not found');
    }
}

// Add this function to update the chart dynamically based on window.allThreats and chart type
function updateThreatChart(viewType = null) {
    if (!window.threatChart) return;
    // Determine chart type
    const type = viewType || window.threatChart.config.type;
    // Get all threats
    const threats = window.allThreats || [];
    // Helper to normalize type
    function normalizeType(str) {
        if (!str) return 'Other';
        str = String(str).trim().toLowerCase();
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
    if (type === 'line') {
        // Group threats by minute (last 10 minutes)
        const now = new Date();
        const labels = [];
        const data = [];
        for (let i = 9; i >= 0; i--) {
            const d = new Date(now.getTime() - i * 60000);
            const label = d.toTimeString().slice(0,5); // HH:MM
            labels.push(label);
            // Count threats in this minute
            const count = threats.filter(t => {
                const tDate = new Date(t.timestamp || Date.now());
                return Math.abs(tDate.getHours() - d.getHours()) === 0 && Math.abs(tDate.getMinutes() - d.getMinutes()) === 0;
            }).length;
            data.push(count);
        }
        window.threatChart.data.labels = labels;
        window.threatChart.data.datasets = [{
            label: 'Threats per Minute',
            data: data,
            borderColor: '#00f7ff',
            backgroundColor: 'rgba(0,247,255,0.15)',
            pointBackgroundColor: '#00f7ff',
            pointBorderColor: '#fff',
            pointRadius: 6,
            pointHoverRadius: 8,
            tension: 0.4,
            fill: true
        }];
        window.threatChart.options.plugins.legend.display = false;
        window.threatChart.options.scales = {
            x: {
                grid: { color: 'rgba(255,255,255,0.1)' },
                ticks: { color: 'white', font: { size: 12 } }
            },
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(255,255,255,0.1)' },
                ticks: { color: 'white', font: { size: 12 } }
            }
        };
        window.threatChart.options.cutout = undefined;
    } else {
        // Pie/Donut/Bar: count by normalized type
        const typeCounts = {};
        threats.forEach(t => {
            const key = normalizeType(t.type);
            typeCounts[key] = (typeCounts[key] || 0) + 1;
        });
        const labels = Object.keys(typeCounts).length ? Object.keys(typeCounts) : ['DDoS','Port Scan','Brute Force','Malware','Other'];
        const data = labels.map(l => typeCounts[l] || 0);
        window.threatChart.data.labels = labels;
        window.threatChart.data.datasets = [{
            data: data,
            backgroundColor: [
                'rgba(255, 45, 123, 0.8)',
                'rgba(255, 165, 0, 0.8)',
                'rgba(0, 247, 255, 0.8)',
                'rgba(123, 45, 255, 0.8)',
                'rgba(100, 100, 100, 0.8)'
            ],
            borderWidth: 0
        }];
        window.threatChart.options.plugins.legend.display = true;
        window.threatChart.options.scales = undefined;
        window.threatChart.options.cutout = (type === 'doughnut') ? '85%' : (type === 'pie' ? '0%' : undefined);
    }
    window.threatChart.update();
}