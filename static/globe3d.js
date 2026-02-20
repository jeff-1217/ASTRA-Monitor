// static/globe3d.js
// Interactive 3D Network Globe with animated arcs, glowing nodes, tooltips, and cyberpunk theme

// Requires three.js and OrbitControls
// Usage: Call initNetworkGlobe3D() after DOM is ready and a div with id 'networkGlobe' exists

function initNetworkGlobe3D() {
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
    scene.background = new THREE.Color(0x050510);
    // Camera
    const camera = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.z = 12;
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
    // Globe (Earth) - dark, cyber style
    const globeGeometry = new THREE.SphereGeometry(5, 64, 64);
    const globeMaterial = new THREE.MeshPhongMaterial({
        color: 0x0a0a1a,
        emissive: 0x0a0a1a,
        shininess: 10,
        transparent: true,
        opacity: 0.95
    });
    const globe = new THREE.Mesh(globeGeometry, globeMaterial);
    scene.add(globe);
    // Lighting
    const ambientLight = new THREE.AmbientLight(0x4040ff, 1.2);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0x00aaff, 1.5, 100);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);
    // Sample city data (lat, lon, name, country, ip)
    const cities = [
        { name: 'New York', country: 'USA', ip: '192.0.2.1', lat: 40.7128, lon: -74.0060 },
        { name: 'London', country: 'UK', ip: '203.0.113.2', lat: 51.5074, lon: -0.1278 },
        { name: 'Tokyo', country: 'Japan', ip: '198.51.100.3', lat: 35.6895, lon: 139.6917 },
        { name: 'Sydney', country: 'Australia', ip: '203.0.113.4', lat: -33.8688, lon: 151.2093 },
        { name: 'Frankfurt', country: 'Germany', ip: '192.0.2.5', lat: 50.1109, lon: 8.6821 },
        { name: 'São Paulo', country: 'Brazil', ip: '198.51.100.6', lat: -23.5505, lon: -46.6333 },
        { name: 'Singapore', country: 'Singapore', ip: '203.0.113.7', lat: 1.3521, lon: 103.8198 },
        { name: 'Johannesburg', country: 'South Africa', ip: '192.0.2.8', lat: -26.2041, lon: 28.0473 }
    ];
    // Convert lat/lon to 3D position on sphere
    function latLonToVector3(lat, lon, radius = 5.01) {
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lon + 180) * (Math.PI / 180);
        return new THREE.Vector3(
            -radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.sin(theta)
        );
    }
    // Glowing node sprite
    function createCircleTexture() {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, size, size);
        const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(0.25, 'rgba(0,255,255,0.95)');
        gradient.addColorStop(0.5, 'rgba(0,170,255,0.8)');
        gradient.addColorStop(0.8, 'rgba(0,170,255,0.4)');
        gradient.addColorStop(1, 'rgba(0,170,255,0)');
        ctx.beginPath();
        ctx.arc(size/2, size/2, size/2, 0, 2 * Math.PI);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
        const texture = new THREE.Texture(canvas);
        texture.needsUpdate = true;
        return texture;
    }
    const nodeTexture = createCircleTexture();
    // Add nodes
    const nodePositions = [];
    cities.forEach(city => {
        const pos = latLonToVector3(city.lat, city.lon);
        nodePositions.push(pos.x, pos.y, pos.z);
    });
    const nodeGeometry = new THREE.BufferGeometry();
    nodeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(nodePositions, 3));
    const nodeMaterial = new THREE.PointsMaterial({
        color: 0x00f7ff,
        size: 1.1,
        map: nodeTexture,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        alphaTest: 0.01
    });
    const nodes = new THREE.Points(nodeGeometry, nodeMaterial);
    scene.add(nodes);
    // Animated arcs (flows)
    const flows = [
        { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
        { from: 3, to: 4 }, { from: 4, to: 5 }, { from: 5, to: 6 },
        { from: 6, to: 7 }, { from: 7, to: 0 }, { from: 0, to: 2 },
        { from: 3, to: 5 }
    ];
    const arcGroup = new THREE.Group();
    scene.add(arcGroup);
    function createArc(start, end, color = 0x00aaff) {
        const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(6.5);
        const curve = new THREE.CatmullRomCurve3([start, mid, end]);
        const points = curve.getPoints(64);
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.7
        });
        return new THREE.Line(geometry, material);
    }
    // Add arcs
    flows.forEach(flow => {
        const from = latLonToVector3(cities[flow.from].lat, cities[flow.from].lon);
        const to = latLonToVector3(cities[flow.to].lat, cities[flow.to].lon);
        const arc = createArc(from, to);
        arcGroup.add(arc);
    });
    // Animated pulse along arcs
    const pulseGroup = new THREE.Group();
    scene.add(pulseGroup);
    function createPulse(start, end, color = 0xffffff) {
        const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(6.5);
        const curve = new THREE.CatmullRomCurve3([start, mid, end]);
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute([start.x, start.y, start.z], 3));
        const material = new THREE.PointsMaterial({
            color: color,
            size: 0.18,
            map: nodeTexture,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const point = new THREE.Points(geometry, material);
        point.userData = { curve, t: 0, speed: 0.008 + Math.random() * 0.01 };
        return point;
    }
    // Add pulses
    flows.forEach(flow => {
        const from = latLonToVector3(cities[flow.from].lat, cities[flow.from].lon);
        const to = latLonToVector3(cities[flow.to].lat, cities[flow.to].lon);
        const pulse = createPulse(from, to, 0xffffff);
        pulseGroup.add(pulse);
    });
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
        const intersects = raycaster.intersectObject(nodes);
        if (intersects.length > 0) {
            const idx = intersects[0].index;
            const city = cities[idx];
            tooltip.style.display = 'block';
            tooltip.style.left = event.clientX + 12 + 'px';
            tooltip.style.top = event.clientY + 12 + 'px';
            tooltip.innerHTML = `<b>${city.name}, ${city.country}</b><br>IP: ${city.ip}<br><span style='color:#fff;'>Lat: ${city.lat.toFixed(2)}, Lon: ${city.lon.toFixed(2)}</span><br><span style='color:#aaa;'>${new Date().toLocaleTimeString()}</span>`;
        } else {
            tooltip.style.display = 'none';
        }
    });
    // Auto-rotation state
    let autoRotate = false;
    const rotateBtn = document.getElementById('rotateGlobe');
    if (rotateBtn) {
        rotateBtn.addEventListener('click', () => {
            autoRotate = !autoRotate;
            rotateBtn.classList.toggle('active', autoRotate);
            rotateBtn.innerHTML = autoRotate ? '<i class="fas fa-sync-alt"></i> Rotating' : '<i class="fas fa-sync-alt"></i> Rotate';
        });
    }
    // Animate
    function animate() {
        // Animate pulses
        pulseGroup.children.forEach((pulse, i) => {
            pulse.userData.t += pulse.userData.speed;
            if (pulse.userData.t > 1) pulse.userData.t = 0;
            const pos = pulse.userData.curve.getPointAt(pulse.userData.t);
            pulse.geometry.setAttribute('position', new THREE.Float32BufferAttribute([pos.x, pos.y, pos.z], 3));
            pulse.geometry.attributes.position.needsUpdate = true;
        });
        // Auto-rotate globe
        if (autoRotate) {
            globe.rotation.y += 0.005;
            arcGroup.rotation.y += 0.005;
            nodes.rotation.y += 0.005;
            pulseGroup.rotation.y += 0.005;
        }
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
} 