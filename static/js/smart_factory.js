const canvas = document.getElementById('factoryCanvas');
const ctx = canvas.getContext('2d');

let devices = [];
let connections = [];
let dataPackets = [];
let animationId = null;
let isSimulating = false;
let sdnController = null;

const factoryLayouts = {
    manufacturing: {
        name: 'Manufacturing Plant',
        zones: [
            { name: 'Production', x: 50, y: 50, w: 400, h: 250, color: '#ffe0e6' },
            { name: 'Quality Control', x: 470, y: 50, w: 250, h: 250, color: '#e0f0ff' },
            { name: 'Packaging', x: 740, y: 50, w: 230, h: 250, color: '#e0ffe0' },
            { name: 'Warehouse', x: 50, y: 320, w: 920, h: 250, color: '#fff5e0' }
        ]
    },
    assembly: {
        name: 'Assembly Line',
        zones: [
            { name: 'Component Storage', x: 50, y: 50, w: 200, h: 520, color: '#ffe0e6' },
            { name: 'Assembly Zone 1', x: 270, y: 50, w: 220, h: 250, color: '#e0f0ff' },
            { name: 'Assembly Zone 2', x: 510, y: 50, w: 220, h: 250, color: '#e0ffe0' },
            { name: 'Testing', x: 750, y: 50, w: 220, h: 250, color: '#fff5e0' },
            { name: 'Dispatch', x: 270, y: 320, w: 700, h: 250, color: '#f0e0ff' }
        ]
    },
    warehouse: {
        name: 'Smart Warehouse',
        zones: [
            { name: 'Receiving', x: 50, y: 50, w: 300, h: 200, color: '#ffe0e6' },
            { name: 'Storage A', x: 370, y: 50, w: 300, h: 200, color: '#e0f0ff' },
            { name: 'Storage B', x: 690, y: 50, w: 280, h: 200, color: '#e0ffe0' },
            { name: 'Picking Zone', x: 50, y: 270, w: 450, h: 300, color: '#fff5e0' },
            { name: 'Shipping', x: 520, y: 270, w: 450, h: 300, color: '#f0e0ff' }
        ]
    },
    processing: {
        name: 'Processing Facility',
        zones: [
            { name: 'Raw Materials', x: 50, y: 50, w: 200, h: 520, color: '#ffe0e6' },
            { name: 'Processing Unit 1', x: 270, y: 50, w: 350, h: 250, color: '#e0f0ff' },
            { name: 'Processing Unit 2', x: 640, y: 50, w: 330, h: 250, color: '#e0ffe0' },
            { name: 'Quality Lab', x: 270, y: 320, w: 350, h: 250, color: '#fff5e0' },
            { name: 'Output Storage', x: 640, y: 320, w: 330, h: 250, color: '#f0e0ff' }
        ]
    }
};

const deviceTypes = [
    { type: 'robot', emoji: '🤖', name: 'Industrial Robot', priority: 'high' },
    { type: 'sensor', emoji: '📡', name: 'IoT Sensor', priority: 'medium' },
    { type: 'machine', emoji: '⚙️', name: 'CNC Machine', priority: 'high' },
    { type: 'conveyor', emoji: '📦', name: 'Conveyor Belt', priority: 'medium' },
    { type: 'gateway', emoji: '🔌', name: 'Edge Gateway', priority: 'high' },
    { type: 'agv', emoji: '🚗', name: 'AGV Vehicle', priority: 'medium' },
    { type: 'plc', emoji: '🎛️', name: 'PLC Controller', priority: 'high' },
    { type: 'camera', emoji: '📷', name: 'Vision Camera', priority: 'medium' }
];

document.getElementById('deviceCount').addEventListener('input', function() {
    document.getElementById('deviceCountLabel').textContent = this.value;
});

document.getElementById('factoryLayout').addEventListener('change', generateFactory);
document.getElementById('deviceCount').addEventListener('change', generateFactory);
document.getElementById('startSimBtn').addEventListener('click', toggleSimulation);
document.getElementById('resetBtn').addEventListener('click', resetSimulation);

function generateFactory() {
    const layoutKey = document.getElementById('factoryLayout').value;
    const deviceCount = parseInt(document.getElementById('deviceCount').value);
    const layout = factoryLayouts[layoutKey];
    
    devices = [];
    connections = [];
    dataPackets = [];
    
    sdnController = {
        id: 'sdn',
        type: 'controller',
        emoji: '🌐',
        name: 'SDN Controller',
        x: canvas.width / 2,
        y: 30,
        priority: 'critical'
    };
    
    const zones = layout.zones;
    const devicesPerZone = Math.ceil(deviceCount / zones.length);
    
    zones.forEach((zone, zoneIdx) => {
        const zoneDevices = Math.min(devicesPerZone, deviceCount - devices.length);
        for (let i = 0; i < zoneDevices; i++) {
            const deviceType = deviceTypes[Math.floor(Math.random() * deviceTypes.length)];
            const padding = 40;
            const x = zone.x + padding + Math.random() * (zone.w - 2 * padding);
            const y = zone.y + padding + Math.random() * (zone.h - 2 * padding);
            
            devices.push({
                id: devices.length,
                type: deviceType.type,
                emoji: deviceType.emoji,
                name: `${deviceType.name} ${devices.length + 1}`,
                x: x,
                y: y,
                zone: zone.name,
                priority: deviceType.priority,
                active: false,
                dataRate: 0
            });
        }
    });
    
    generateConnections();
    drawFactory();
}

function generateConnections() {
    connections = [];
    
    devices.forEach((device, idx) => {
        devices.forEach((other, otherIdx) => {
            if (idx < otherIdx) {
                const dist = Math.hypot(device.x - other.x, device.y - other.y);
                if (dist < 200) {
                    connections.push({
                        from: idx,
                        to: otherIdx,
                        weight: Math.round(dist),
                        active: false,
                        load: 0
                    });
                }
            }
        });
        
        const distToController = Math.hypot(device.x - sdnController.x, device.y - sdnController.y);
        if (distToController < 400 && Math.random() > 0.5) {
            connections.push({
                from: idx,
                to: 'sdn',
                weight: Math.round(distToController),
                active: false,
                isControlPath: true
            });
        }
    });
}

function drawFactory() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#f8f8f8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    const layoutKey = document.getElementById('factoryLayout').value;
    const layout = factoryLayouts[layoutKey];
    
    layout.zones.forEach(zone => {
        ctx.fillStyle = zone.color;
        ctx.fillRect(zone.x, zone.y, zone.w, zone.h);
        ctx.strokeStyle = '#ccc';
        ctx.lineWidth = 2;
        ctx.strokeRect(zone.x, zone.y, zone.w, zone.h);
        
        ctx.fillStyle = '#666';
        ctx.font = 'bold 12px Arial';
        ctx.fillText(zone.name, zone.x + 10, zone.y + 20);
    });
    
    const networkMode = document.getElementById('networkMode').value;
    
    connections.forEach(conn => {
        const fromDevice = conn.from === 'sdn' ? sdnController : devices[conn.from];
        const toDevice = conn.to === 'sdn' ? sdnController : devices[conn.to];
        
        ctx.beginPath();
        ctx.moveTo(fromDevice.x, fromDevice.y);
        ctx.lineTo(toDevice.x, toDevice.y);
        
        if (conn.isControlPath) {
            ctx.strokeStyle = conn.active ? '#9c27b0' : '#e1bee7';
            ctx.setLineDash([5, 5]);
            ctx.lineWidth = conn.active ? 3 : 1;
        } else if (conn.active) {
            if (networkMode === 'proposed' || networkMode === 'compare') {
                ctx.strokeStyle = '#4caf50';
                ctx.lineWidth = 4;
            } else {
                ctx.strokeStyle = '#f44336';
                ctx.lineWidth = 3;
            }
            ctx.setLineDash([]);
        } else {
            ctx.strokeStyle = '#ddd';
            ctx.lineWidth = 1;
            ctx.setLineDash([]);
        }
        
        ctx.stroke();
        ctx.setLineDash([]);
    });
    
    ctx.beginPath();
    ctx.arc(sdnController.x, sdnController.y, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#673ab7';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sdnController.emoji, sdnController.x, sdnController.y);
    
    ctx.fillStyle = '#333';
    ctx.font = 'bold 10px Arial';
    ctx.fillText('SDN Controller', sdnController.x, sdnController.y + 45);
    
    devices.forEach(device => {
        ctx.beginPath();
        ctx.arc(device.x, device.y, 22, 0, Math.PI * 2);
        
        let bgColor = '#c2185b';
        if (device.priority === 'high') bgColor = '#1976d2';
        if (device.active) bgColor = '#4caf50';
        
        ctx.fillStyle = bgColor;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.font = '18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(device.emoji, device.x, device.y);
        
        if (device.active && device.dataRate > 0) {
            ctx.fillStyle = '#333';
            ctx.font = '9px Arial';
            ctx.fillText(`${device.dataRate} Mbps`, device.x, device.y + 32);
        }
    });
    
    dataPackets.forEach(packet => {
        ctx.beginPath();
        ctx.arc(packet.x, packet.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = packet.color || '#ff9800';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.stroke();
    });
}

function toggleSimulation() {
    if (isSimulating) {
        stopSimulation();
    } else {
        startSimulation();
    }
}

function startSimulation() {
    isSimulating = true;
    document.getElementById('startSimBtn').textContent = '⏹️ Stop Simulation';
    document.getElementById('startSimBtn').classList.add('active');
    
    const trafficLoad = document.getElementById('trafficLoad').value;
    let activeRatio = 0.5;
    if (trafficLoad === 'low') activeRatio = 0.2;
    if (trafficLoad === 'high') activeRatio = 0.9;
    
    const activeCount = Math.ceil(devices.length * activeRatio);
    const shuffled = [...devices].sort(() => Math.random() - 0.5);
    
    shuffled.slice(0, activeCount).forEach(device => {
        device.active = true;
        device.dataRate = Math.floor(Math.random() * 100) + 10;
    });
    
    activateConnections();
    updateMetrics();
    animateDataFlow();
}

function stopSimulation() {
    isSimulating = false;
    document.getElementById('startSimBtn').textContent = '▶️ Start Simulation';
    document.getElementById('startSimBtn').classList.remove('active');
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    
    devices.forEach(d => { d.active = false; d.dataRate = 0; });
    connections.forEach(c => { c.active = false; });
    dataPackets = [];
    drawFactory();
}

function resetSimulation() {
    stopSimulation();
    generateFactory();
    resetMetrics();
}

function activateConnections() {
    const networkMode = document.getElementById('networkMode').value;
    const activeDevices = devices.filter(d => d.active);
    
    connections.forEach(c => c.active = false);
    
    if (networkMode === 'existing') {
        connections.forEach(conn => {
            const fromActive = conn.from === 'sdn' || (devices[conn.from] && devices[conn.from].active);
            const toActive = conn.to === 'sdn' || (devices[conn.to] && devices[conn.to].active);
            if (fromActive || toActive) {
                conn.active = Math.random() > 0.3;
            }
        });
    } else {
        const sortedConns = [...connections].sort((a, b) => a.weight - b.weight);
        const optimalCount = Math.ceil(connections.length * 0.4);
        sortedConns.slice(0, optimalCount).forEach(conn => {
            const fromActive = conn.from === 'sdn' || (devices[conn.from] && devices[conn.from].active);
            const toActive = conn.to === 'sdn' || (devices[conn.to] && devices[conn.to].active);
            if (fromActive || toActive) {
                conn.active = true;
            }
        });
    }
}

function animateDataFlow() {
    if (!isSimulating) return;
    
    const activeConns = connections.filter(c => c.active && !c.isControlPath);
    
    if (Math.random() > 0.7 && activeConns.length > 0) {
        const conn = activeConns[Math.floor(Math.random() * activeConns.length)];
        const fromDevice = conn.from === 'sdn' ? sdnController : devices[conn.from];
        const toDevice = conn.to === 'sdn' ? sdnController : devices[conn.to];
        
        const networkMode = document.getElementById('networkMode').value;
        
        dataPackets.push({
            x: fromDevice.x,
            y: fromDevice.y,
            targetX: toDevice.x,
            targetY: toDevice.y,
            speed: networkMode === 'proposed' ? 4 : 2,
            color: networkMode === 'proposed' ? '#4caf50' : '#f44336'
        });
    }
    
    dataPackets = dataPackets.filter(packet => {
        const dx = packet.targetX - packet.x;
        const dy = packet.targetY - packet.y;
        const dist = Math.hypot(dx, dy);
        
        if (dist < 5) return false;
        
        packet.x += (dx / dist) * packet.speed;
        packet.y += (dy / dist) * packet.speed;
        return true;
    });
    
    drawFactory();
    animationId = requestAnimationFrame(animateDataFlow);
}

function updateMetrics() {
    const networkMode = document.getElementById('networkMode').value;
    const trafficLoad = document.getElementById('trafficLoad').value;
    
    let loadMultiplier = 1;
    if (trafficLoad === 'low') loadMultiplier = 0.5;
    if (trafficLoad === 'high') loadMultiplier = 1.5;
    
    let latency, throughput, energy, delivery;
    
    if (networkMode === 'existing') {
        latency = Math.round(45 * loadMultiplier + Math.random() * 20);
        throughput = Math.round(60 / loadMultiplier + Math.random() * 10);
        energy = Math.round(55 + Math.random() * 10);
        delivery = Math.round(85 - (loadMultiplier * 10) + Math.random() * 5);
    } else {
        latency = Math.round(15 * loadMultiplier + Math.random() * 10);
        throughput = Math.round(95 / loadMultiplier + Math.random() * 10);
        energy = Math.round(82 + Math.random() * 8);
        delivery = Math.round(97 - (loadMultiplier * 3) + Math.random() * 3);
    }
    
    document.getElementById('latencyValue').textContent = latency + ' ms';
    document.getElementById('throughputValue').textContent = throughput + ' Mbps';
    document.getElementById('energyValue').textContent = energy + '%';
    document.getElementById('deliveryValue').textContent = delivery + '%';
    
    document.getElementById('latencyBar').style.width = Math.min(100, latency) + '%';
    document.getElementById('throughputBar').style.width = throughput + '%';
    document.getElementById('energyBar').style.width = energy + '%';
    document.getElementById('deliveryBar').style.width = delivery + '%';
    
    const activeDevices = devices.filter(d => d.active);
    const activeConns = connections.filter(c => c.active);
    
    document.getElementById('flowStats').innerHTML = `
        <p><strong>Active Devices:</strong> ${activeDevices.length} / ${devices.length}</p>
        <p><strong>Active Connections:</strong> ${activeConns.length} / ${connections.length}</p>
        <p><strong>Network Mode:</strong> ${networkMode === 'existing' ? 'Bellman-Ford (Existing)' : 'A* SDN (Proposed)'}</p>
        <p><strong>Traffic Load:</strong> ${trafficLoad.charAt(0).toUpperCase() + trafficLoad.slice(1)}</p>
    `;
}

function resetMetrics() {
    document.getElementById('latencyValue').textContent = '-- ms';
    document.getElementById('throughputValue').textContent = '-- Mbps';
    document.getElementById('energyValue').textContent = '-- %';
    document.getElementById('deliveryValue').textContent = '-- %';
    
    document.getElementById('latencyBar').style.width = '0%';
    document.getElementById('throughputBar').style.width = '0%';
    document.getElementById('energyBar').style.width = '0%';
    document.getElementById('deliveryBar').style.width = '0%';
    
    document.getElementById('flowStats').innerHTML = 'Select devices and start simulation to see data flow';
}

generateFactory();
