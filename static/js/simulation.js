let networkData = null;
let canvas, ctx;
let selectedSource = null;
let selectedDest = null;

document.addEventListener('DOMContentLoaded', function() {
    canvas = document.getElementById('networkCanvas');
    ctx = canvas.getContext('2d');
    
    document.getElementById('sourceNode').addEventListener('change', function() {
        selectedSource = this.value !== '' ? parseInt(this.value) : null;
        updateNodeBadges();
        checkPathButton();
        redrawCanvas();
    });
    
    document.getElementById('destNode').addEventListener('change', function() {
        selectedDest = this.value !== '' ? parseInt(this.value) : null;
        updateNodeBadges();
        checkPathButton();
        redrawCanvas();
    });
    
    document.getElementById('numNodes').addEventListener('change', function() {
        existingExploredPaths = [];
        createNetwork();
    });
    
    createNetwork();
});

function updateNodeBadges() {
    const sourceBadge = document.getElementById('sourceBadge');
    const destBadge = document.getElementById('destBadge');
    
    if (selectedSource !== null) {
        sourceBadge.style.display = 'inline-flex';
        document.getElementById('sourceDisplay').textContent = selectedSource;
    } else {
        sourceBadge.style.display = 'none';
    }
    
    if (selectedDest !== null) {
        destBadge.style.display = 'inline-flex';
        document.getElementById('destDisplay').textContent = selectedDest;
    } else {
        destBadge.style.display = 'none';
    }
}

function checkPathButton() {
    const btn = document.getElementById('findPathBtn');
    btn.disabled = selectedSource === null || selectedDest === null || selectedSource === selectedDest;
}

function createNetwork() {
    const numNodes = parseInt(document.getElementById('numNodes').value);
    
    fetch('/api/create-network', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ num_nodes: numNodes })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            networkData = data;
            populateNodeSelectors(data.num_nodes);
            drawNetwork(data);
        }
    })
    .catch(error => console.error('Error:', error));
}

function populateNodeSelectors(numNodes) {
    const sourceSelect = document.getElementById('sourceNode');
    const destSelect = document.getElementById('destNode');
    
    sourceSelect.innerHTML = '<option value="">Select source...</option>';
    destSelect.innerHTML = '<option value="">Select destination...</option>';
    
    for (let i = 0; i < numNodes; i++) {
        sourceSelect.innerHTML += `<option value="${i}">Node ${i}</option>`;
        destSelect.innerHTML += `<option value="${i}">Node ${i}</option>`;
    }
    
    selectedSource = null;
    selectedDest = null;
    updateNodeBadges();
    checkPathButton();
    document.getElementById('pathResults').style.display = 'none';
}

let existingExploredPaths = [];

function drawNetwork(data, existingPath = null, proposedPath = null) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    
    data.connections.forEach(conn => {
        const node1 = data.positions[conn[0]];
        const node2 = data.positions[conn[1]];
        ctx.beginPath();
        ctx.moveTo(node1.x, node1.y);
        ctx.lineTo(node2.x, node2.y);
        ctx.stroke();
    });
    
    if (existingExploredPaths && existingExploredPaths.length > 0) {
        const colors = ['#ffcdd2', '#ef9a9a', '#e57373', '#ef5350', '#f44336'];
        existingExploredPaths.forEach((pathData, idx) => {
            if (idx > 0 && pathData.path && pathData.path.length > 1) {
                ctx.strokeStyle = colors[Math.min(idx, colors.length - 1)];
                ctx.lineWidth = 3;
                ctx.setLineDash([8, 4]);
                ctx.globalAlpha = 0.6;
                
                for (let i = 0; i < pathData.path.length - 1; i++) {
                    const node1 = data.positions[pathData.path[i]];
                    const node2 = data.positions[pathData.path[i + 1]];
                    ctx.beginPath();
                    ctx.moveTo(node1.x, node1.y);
                    ctx.lineTo(node2.x, node2.y);
                    ctx.stroke();
                }
                ctx.setLineDash([]);
                ctx.globalAlpha = 1.0;
            }
        });
    }
    
    if (existingPath && existingPath.length > 1) {
        ctx.strokeStyle = '#9e9e9e';
        ctx.lineWidth = 5;
        ctx.setLineDash([10, 5]);
        
        for (let i = 0; i < existingPath.length - 1; i++) {
            const node1 = data.positions[existingPath[i]];
            const node2 = data.positions[existingPath[i + 1]];
            ctx.beginPath();
            ctx.moveTo(node1.x, node1.y);
            ctx.lineTo(node2.x, node2.y);
            ctx.stroke();
        }
        ctx.setLineDash([]);
    }
    
    if (proposedPath && proposedPath.length > 1) {
        ctx.strokeStyle = '#4caf50';
        ctx.lineWidth = 6;
        
        for (let i = 0; i < proposedPath.length - 1; i++) {
            const node1 = data.positions[proposedPath[i]];
            const node2 = data.positions[proposedPath[i + 1]];
            ctx.beginPath();
            ctx.moveTo(node1.x, node1.y);
            ctx.lineTo(node2.x, node2.y);
            ctx.stroke();
        }
    }
    
    data.positions.forEach(node => {
        let color = '#c2185b';
        let radius = 18;
        
        if (node.id === selectedSource) {
            color = '#4caf50';
            radius = 22;
        } else if (node.id === selectedDest) {
            color = '#2196f3';
            radius = 22;
        }
        
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.id, node.x, node.y);
    });
}

function redrawCanvas() {
    if (networkData) {
        drawNetwork(networkData);
    }
}

function findPaths() {
    if (selectedSource === null || selectedDest === null) return;
    
    const numNodes = parseInt(document.getElementById('numNodes').value);
    
    fetch('/api/find-path', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            source: selectedSource,
            destination: selectedDest,
            num_nodes: numNodes
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            existingExploredPaths = data.existing.explored_paths || [];
            displayPathResults(data);
            drawNetwork(networkData, data.existing.path, data.proposed.path);
            flashPath();
        }
    })
    .catch(error => console.error('Error:', error));
}

function displayPathResults(data) {
    document.getElementById('pathResults').style.display = 'block';
    
    displayPath('existingPathDisplay', data.existing.path);
    displayPath('proposedPathDisplay', data.proposed.path);
    
    document.getElementById('existingCost').textContent = data.existing.cost.toFixed(2);
    document.getElementById('existingHops').textContent = data.existing.hops;
    document.getElementById('proposedCost').textContent = data.proposed.cost.toFixed(2);
    document.getElementById('proposedHops').textContent = data.proposed.hops;
    
    const exploredPathsContainer = document.getElementById('exploredPathsContainer');
    if (exploredPathsContainer && data.existing.explored_paths) {
        exploredPathsContainer.style.display = 'block';
        document.getElementById('exploredPathsCount').textContent = data.existing.paths_explored_count || data.existing.explored_paths.length;
        
        const exploredList = document.getElementById('exploredPathsList');
        exploredList.innerHTML = '';
        data.existing.explored_paths.forEach((p, idx) => {
            const pathStr = p.path.join(' → ');
            const isSelected = idx === 0;
            exploredList.innerHTML += `
                <div class="explored-path-item ${isSelected ? 'selected-path' : ''}">
                    <span class="path-rank">#${idx + 1}</span>
                    <span class="path-route">${pathStr}</span>
                    <span class="path-info">Cost: ${p.cost} | Hops: ${p.hops}</span>
                </div>
            `;
        });
    }
    
    const tableBody = document.getElementById('metricsTable');
    tableBody.innerHTML = '';
    
    const metrics = [
        { name: 'Path Cost', ex: data.existing.cost, pr: data.proposed.cost, lower: true },
        { name: 'Hop Count', ex: data.existing.hops, pr: data.proposed.hops, lower: true },
        { name: 'Paths Explored', ex: data.existing.paths_explored_count || 1, pr: 1, lower: true },
        { name: 'Flow Table Entries', ex: data.existing.metrics.flow_table_entries, pr: data.proposed.metrics.flow_table_entries, lower: true },
        { name: 'Convergence Time (ms)', ex: data.existing.metrics.convergence_time.toFixed(2), pr: data.proposed.metrics.convergence_time.toFixed(2), lower: true },
        { name: 'Protocol Overhead', ex: (data.existing.metrics.protocol_overhead * 100).toFixed(0) + '%', pr: (data.proposed.metrics.protocol_overhead * 100).toFixed(0) + '%', lower: true },
        { name: 'Efficiency Rating', ex: (data.existing.metrics.efficiency_rating * 100).toFixed(0) + '%', pr: (data.proposed.metrics.efficiency_rating * 100).toFixed(0) + '%', lower: false }
    ];
    
    metrics.forEach(m => {
        const exVal = parseFloat(m.ex);
        const prVal = parseFloat(m.pr);
        let improvement;
        
        if (m.lower) {
            improvement = ((exVal - prVal) / exVal * 100).toFixed(1);
        } else {
            improvement = ((prVal - exVal) / exVal * 100).toFixed(1);
        }
        
        const improvementClass = parseFloat(improvement) > 0 ? 'improvement-positive' : 'improvement-negative';
        const improvementText = parseFloat(improvement) > 0 ? `+${improvement}%` : `${improvement}%`;
        
        tableBody.innerHTML += `
            <tr>
                <td>${m.name}</td>
                <td>${m.ex}</td>
                <td>${m.pr}</td>
                <td class="${improvementClass}">${improvementText}</td>
            </tr>
        `;
    });
}

function displayPath(elementId, path) {
    const container = document.getElementById(elementId);
    container.innerHTML = '';
    
    if (!path || path.length === 0) {
        container.innerHTML = '<span>No path found</span>';
        return;
    }
    
    path.forEach((node, index) => {
        container.innerHTML += `<span class="path-node">${node}</span>`;
        if (index < path.length - 1) {
            container.innerHTML += `<span class="path-arrow">→</span>`;
        }
    });
}

function flashPath() {
    const pathResults = document.getElementById('pathResults');
    pathResults.classList.add('flash-path');
    setTimeout(() => {
        pathResults.classList.remove('flash-path');
    }, 1500);
}
