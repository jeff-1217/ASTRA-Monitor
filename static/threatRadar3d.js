// static/threatRadar3d.js
// 3D Cyber Threat Radar Visualization (Neon/Cyberpunk Theme)
// Requires three.js and OrbitControls
// Usage: Call initThreatRadar3D() after DOM is ready and a div with id 'threatRadar3D' exists

function initThreatRadar3D() {
    const container = document.getElementById('threatRadar3D');
    if (!container) {
        console.error('Threat radar container not found');
        return;
    }
    // Clear previous renderer if it exists
    const existingRenderer = container.querySelector('canvas');
    if (existingRenderer) {
        container.removeChild(existingRenderer);
    }
    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050510);
    // Camera
    const camera = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(0, 10, 18);
    camera.lookAt(0, 0, 0);
    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x050510, 1);
    container.appendChild(renderer.domElement);
    // Controls
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI / 2.1;
    controls.minPolarAngle = Math.PI / 3.5;
    // Radar base (circular grid)
    const radarRadius = 7;
    const radarSegments = 64;
    const radarGeometry = new THREE.RingGeometry(radarRadius * 0.15, radarRadius, radarSegments, 1);
    const radarMaterial = new THREE.MeshBasicMaterial({
        color: 0x00f7ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.12
    });
    const radarBase = new THREE.Mesh(radarGeometry, radarMaterial);
    radarBase.rotation.x = -Math.PI / 2;
    scene.add(radarBase);
    // Radar grid lines
    for (let i = 1; i <= 4; i++) {
        const circleGeom = new THREE.RingGeometry(radarRadius * i / 4 - 0.01, radarRadius * i / 4, radarSegments);
        const circleMat = new THREE.MeshBasicMaterial({ color: 0x00f7ff, transparent: true, opacity: 0.18, side: THREE.DoubleSide });
        const circle = new THREE.Mesh(circleGeom, circleMat);
        circle.rotation.x = -Math.PI / 2;
        scene.add(circle);
    }
    for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 / 8) * i;
        const lineGeom = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0.01, 0),
            new THREE.Vector3(radarRadius * Math.cos(angle), 0.01, radarRadius * Math.sin(angle))
        ]);
        const lineMat = new THREE.LineBasicMaterial({ color: 0x00f7ff, transparent: true, opacity: 0.18 });
        const line = new THREE.Line(lineGeom, lineMat);
        scene.add(line);
    }
    // Center protected system
    const centerGeom = new THREE.SphereGeometry(0.45, 32, 32);
    const centerMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
    const centerSphere = new THREE.Mesh(centerGeom, centerMat);
    centerSphere.position.set(0, 0.1, 0);
    scene.add(centerSphere);
    // Radar sweep
    const sweepGeom = new THREE.CylinderGeometry(0, radarRadius, 0.1, 64, 1, true);
    const sweepMat = new THREE.MeshBasicMaterial({
        color: 0x00f7ff,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide
    });
    const sweep = new THREE.Mesh(sweepGeom, sweepMat);
    sweep.position.y = 0.11;
    sweep.rotation.x = -Math.PI / 2;
    scene.add(sweep);
    // Threat severity colors
    const severityColors = {
        low: 0x00ff99,
        medium: 0xffff00,
        high: 0xff9900,
        critical: 0xff2d7b
    };
    // Simulated threat data
    let threats = [
        { ip: '203.0.113.10', type: 'Malware', severity: 'critical', time: Date.now(), angle: Math.random() * Math.PI * 2, dist: 0.7, ping: true },
        { ip: '198.51.100.22', type: 'Brute Force', severity: 'high', time: Date.now(), angle: Math.random() * Math.PI * 2, dist: 0.5, ping: true },
        { ip: '192.0.2.33', type: 'SQLi', severity: 'medium', time: Date.now(), angle: Math.random() * Math.PI * 2, dist: 0.3, ping: true },
        { ip: '203.0.113.44', type: 'Recon', severity: 'low', time: Date.now(), angle: Math.random() * Math.PI * 2, dist: 0.9, ping: true }
    ];
    // Blip group
    const blipGroup = new THREE.Group();
    scene.add(blipGroup);
    // Blip sprite
    function createBlipTexture(color) {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, size, size);
        const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(0.3, `rgba(${(color>>16)&255},${(color>>8)&255},${color&255},0.8)`);
        gradient.addColorStop(0.7, `rgba(${(color>>16)&255},${(color>>8)&255},${color&255},0.3)`);
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.arc(size/2, size/2, size/2, 0, 2 * Math.PI);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
        const texture = new THREE.Texture(canvas);
        texture.needsUpdate = true;
        return texture;
    }
    // Add blips
    function updateBlips() {
        blipGroup.clear();
        threats.forEach((threat, idx) => {
            const r = radarRadius * threat.dist;
            const x = r * Math.cos(threat.angle);
            const z = r * Math.sin(threat.angle);
            const color = severityColors[threat.severity] || 0xffffff;
            const blipMat = new THREE.PointsMaterial({
                color: color,
                size: 1.2,
                map: createBlipTexture(color),
                transparent: true,
                opacity: 1,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            const blipGeom = new THREE.BufferGeometry();
            blipGeom.setAttribute('position', new THREE.Float32BufferAttribute([x, 0.13, z], 3));
            const blip = new THREE.Points(blipGeom, blipMat);
            blip.userData = { ...threat, idx };
            blipGroup.add(blip);
        });
    }
    updateBlips();
    // Ping/ripple animation for new threats
    const pingGroup = new THREE.Group();
    scene.add(pingGroup);
    function addPing(x, z, color) {
        const ringGeom = new THREE.RingGeometry(0.1, 0.12, 32);
        const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(ringGeom, ringMat);
        ring.position.set(x, 0.12, z);
        ring.rotation.x = -Math.PI / 2;
        ring.userData = { t: 0 };
        pingGroup.add(ring);
    }
    // Tooltip
    const tooltip = document.createElement('div');
    tooltip.style.position = 'absolute';
    tooltip.style.background = 'rgba(10,20,40,0.95)';
    tooltip.style.color = '#00f7ff';
    tooltip.style.padding = '6px 12px';
    tooltip.style.borderRadius = '6px';
    tooltip.style.pointerEvents = 'none';
    tooltip.style.display = 'none';
    tooltip.style.fontSize = '13px';
    tooltip.style.fontFamily = 'monospace';
    tooltip.style.boxShadow = '0 2px 12px #00f7ff44';
    container.appendChild(tooltip);
    // Raycaster for tooltips
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    renderer.domElement.addEventListener('mousemove', (event) => {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(blipGroup.children);
        if (intersects.length > 0) {
            const threat = intersects[0].object.userData;
            tooltip.style.display = 'block';
            tooltip.style.left = event.clientX + 12 + 'px';
            tooltip.style.top = event.clientY + 12 + 'px';
            tooltip.innerHTML = `<b>${threat.type}</b> <span style='color:${threat.severity === 'critical' ? '#ff2d7b' : threat.severity === 'high' ? '#ff9900' : threat.severity === 'medium' ? '#ffff00' : '#00ff99'}'>${threat.severity}</span><br>IP: ${threat.ip}<br><span style='color:#fff;'>${new Date(threat.time).toLocaleTimeString()}</span>`;
        } else {
            tooltip.style.display = 'none';
        }
    });
    // Animate
    let sweepAngle = 0;
    function animate() {
        // Radar sweep
        sweepAngle += 0.012;
        sweep.rotation.y = sweepAngle;
        // Animate pings
        pingGroup.children.forEach((ring, i) => {
            ring.userData.t += 0.025;
            ring.scale.set(1 + ring.userData.t * 2, 1 + ring.userData.t * 2, 1);
            ring.material.opacity = 0.7 * (1 - ring.userData.t);
        });
        for (let i = pingGroup.children.length - 1; i >= 0; i--) {
            if (pingGroup.children[i].userData.t > 1) {
                pingGroup.remove(pingGroup.children[i]);
            }
        }
        // Animate new threat pings
        threats.forEach((threat, idx) => {
            if (threat.ping) {
                const r = radarRadius * threat.dist;
                const x = r * Math.cos(threat.angle);
                const z = r * Math.sin(threat.angle);
                addPing(x, z, severityColors[threat.severity] || 0xffffff);
                threat.ping = false;
            }
        });
        controls.update();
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
    // Side panel/legend (HTML, not 3D)
    let legend = document.getElementById('threatRadarLegend');
    if (!legend) {
        legend = document.createElement('div');
        legend.id = 'threatRadarLegend';
        legend.style.position = 'absolute';
        legend.style.top = '20px';
        legend.style.right = '20px';
        legend.style.background = 'rgba(10,20,40,0.95)';
        legend.style.color = '#00f7ff';
        legend.style.padding = '16px 20px';
        legend.style.borderRadius = '10px';
        legend.style.fontFamily = 'monospace';
        legend.style.fontSize = '14px';
        legend.style.boxShadow = '0 2px 12px #00f7ff44';
        legend.style.zIndex = 10;
        container.appendChild(legend);
    }
    function updateLegend() {
        const total = threats.length;
        const typeCounts = {};
        threats.forEach(t => { typeCounts[t.type] = (typeCounts[t.type] || 0) + 1; });
        const topTypes = Object.entries(typeCounts).sort((a, b) => b[1] - a[1]).slice(0, 3);
        legend.innerHTML = `
            <b style='color:#fff;'>Threat Radar</b><br>
            <span style='color:#aaa;'>Total Threats:</span> <b>${total}</b><br>
            <span style='color:#aaa;'>Top Types:</span> ${topTypes.map(([type, count]) => `<span style='color:#ff2d7b;'>${type}</span> <b>${count}</b>`).join(', ')}<br>
            <span style='color:#aaa;'>Recent Alerts:</span><br>
            <ul style='margin:0 0 0 10px;padding:0;list-style:none;max-height:80px;overflow-y:auto;'>
                ${threats.slice(-5).reverse().map(t => `<li style='color:${t.severity === 'critical' ? '#ff2d7b' : t.severity === 'high' ? '#ff9900' : t.severity === 'medium' ? '#ffff00' : '#00ff99'}'>${t.type} (${t.severity}) - ${t.ip}</li>`).join('')}
            </ul>
        `;
    }
    updateLegend();
    // Simulate new threats every few seconds
    setInterval(() => {
        if (threats.length > 20) threats.shift();
        const severities = ['low', 'medium', 'high', 'critical'];
        const types = ['Malware', 'Brute Force', 'SQLi', 'Recon', 'Phishing'];
        threats.push({
            ip: `203.0.113.${Math.floor(Math.random()*200+10)}`,
            type: types[Math.floor(Math.random()*types.length)],
            severity: severities[Math.floor(Math.random()*severities.length)],
            time: Date.now(),
            angle: Math.random() * Math.PI * 2,
            dist: 0.2 + Math.random() * 0.8,
            ping: true
        });
        updateBlips();
        updateLegend();
    }, 3500);
} 