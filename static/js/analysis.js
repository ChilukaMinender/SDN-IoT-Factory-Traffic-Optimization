document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('analysisNodes').addEventListener('change', updateMaxValues);
    updateMaxValues();
});

function updateMaxValues() {
    const numNodes = parseInt(document.getElementById('analysisNodes').value);
    document.getElementById('analysisSource').max = numNodes - 1;
    document.getElementById('analysisDest').max = numNodes - 1;
    
    if (parseInt(document.getElementById('analysisDest').value) >= numNodes) {
        document.getElementById('analysisDest').value = numNodes - 1;
    }
}

async function runAnalysis() {
    const numNodes = parseInt(document.getElementById('analysisNodes').value);
    const numClusters = parseInt(document.getElementById('numClusters').value);
    const source = parseInt(document.getElementById('analysisSource').value);
    const dest = parseInt(document.getElementById('analysisDest').value);
    
    resetTaskStatus();
    
    await runShortestPathAnalysis(source, dest, numNodes);
    
    await runClusterHeadAnalysis(numClusters, numNodes);
    
    await runAllPathsAnalysis(source, dest, numNodes);
    
    await runProtocolMetricsAnalysis(numNodes);
}

function resetTaskStatus() {
    for (let i = 1; i <= 4; i++) {
        document.getElementById(`task${i}Status`).className = 'status-indicator status-inactive';
    }
}

function setTaskActive(taskNum) {
    for (let i = 1; i < taskNum; i++) {
        document.getElementById(`task${i}Status`).className = 'status-indicator status-completed';
    }
    document.getElementById(`task${taskNum}Status`).className = 'status-indicator status-active';
}

function setTaskCompleted(taskNum) {
    document.getElementById(`task${taskNum}Status`).className = 'status-indicator status-completed';
}

async function runShortestPathAnalysis(source, dest, numNodes) {
    setTaskActive(1);
    
    try {
        const response = await fetch('/api/find-path', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ source, destination: dest, num_nodes: numNodes })
        });
        
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('shortestPathCard').style.display = 'block';
            
            displayAnalysisPath('existingAnalysisPath', data.existing.path);
            displayAnalysisPath('proposedAnalysisPath', data.proposed.path);
            
            document.getElementById('existingAnalysisCost').textContent = data.existing.cost.toFixed(2);
            document.getElementById('proposedAnalysisCost').textContent = data.proposed.cost.toFixed(2);
            document.getElementById('existingIterations').textContent = data.existing.metrics.iteration_count;
            document.getElementById('proposedIterations').textContent = data.proposed.metrics.iteration_count;
            
            setTaskCompleted(1);
        }
    } catch (error) {
        console.error('Error in shortest path analysis:', error);
    }
}

async function runClusterHeadAnalysis(numClusters, numNodes) {
    setTaskActive(2);
    
    try {
        const response = await fetch('/api/cluster-heads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ num_clusters: numClusters, num_nodes: numNodes })
        });
        
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('clusterHeadCard').style.display = 'block';
            
            const existingTable = document.getElementById('existingClusterTable');
            existingTable.innerHTML = '';
            data.existing.forEach(ch => {
                existingTable.innerHTML += `
                    <tr>
                        <td><span class="node-badge">${ch.node_id}</span></td>
                        <td>${ch.degree}</td>
                        <td>${(ch.efficiency * 100).toFixed(1)}%</td>
                    </tr>
                `;
            });
            
            const proposedTable = document.getElementById('proposedClusterTable');
            proposedTable.innerHTML = '';
            data.proposed.forEach(ch => {
                proposedTable.innerHTML += `
                    <tr>
                        <td><span class="node-badge" style="background: #2e7d32;">${ch.node_id}</span></td>
                        <td>${ch.combined_score.toFixed(4)}</td>
                        <td>${ch.betweenness.toFixed(4)}</td>
                        <td>${(ch.efficiency * 100).toFixed(1)}%</td>
                    </tr>
                `;
            });
            
            setTaskCompleted(2);
        }
    } catch (error) {
        console.error('Error in cluster head analysis:', error);
    }
}

async function runAllPathsAnalysis(source, dest, numNodes) {
    setTaskActive(3);
    
    try {
        const response = await fetch('/api/all-paths', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ source, destination: dest, num_nodes: numNodes })
        });
        
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('allPathsCard').style.display = 'block';
            document.getElementById('totalPathsInfo').textContent = 
                `Found ${data.total_paths} possible paths. Showing top 10 by cost:`;
            
            const tableBody = document.getElementById('allPathsTable');
            tableBody.innerHTML = '';
            
            data.paths.forEach((p, index) => {
                const pathStr = p.path.join(' → ');
                const isOptimal = index === 0;
                
                tableBody.innerHTML += `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${pathStr}</td>
                        <td>${p.hops}</td>
                        <td>${p.cost.toFixed(2)}</td>
                        <td>${isOptimal ? '<span class="comparison-badge badge-better">Optimal</span>' : ''}</td>
                    </tr>
                `;
            });
            
            setTaskCompleted(3);
        }
    } catch (error) {
        console.error('Error in all paths analysis:', error);
    }
}

async function runProtocolMetricsAnalysis(numNodes) {
    setTaskActive(4);
    
    try {
        const response = await fetch('/api/performance-metrics', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                num_nodes: numNodes,
                transmission_power: 20,
                channel_bandwidth: 20,
                path_length: 5,
                node_density: 0.5,
                max_table_size: 1000,
                flow_entries: 10,
                noise_floor: -90,
                frequency: 2400,
                packet_size: 1024,
                modulation_order: 16,
                coding_rate: 0.75
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('protocolMetricsCard').style.display = 'block';
            
            const existing = data.comparison.existing;
            const proposed = data.comparison.proposed;
            
            document.getElementById('ftuExisting').textContent = existing.flow_table_utilization.toFixed(2) + '%';
            document.getElementById('ftuProposed').textContent = proposed.flow_table_utilization.toFixed(2) + '%';
            
            document.getElementById('convExisting').textContent = (existing.protocol_overhead * 100).toFixed(1);
            document.getElementById('convProposed').textContent = (proposed.protocol_overhead * 100).toFixed(1);
            
            document.getElementById('overheadExisting').textContent = (existing.protocol_overhead * 100).toFixed(0) + '%';
            document.getElementById('overheadProposed').textContent = (proposed.protocol_overhead * 100).toFixed(0) + '%';
            
            document.getElementById('effExisting').textContent = (existing.protocol_efficiency * 100).toFixed(0) + '%';
            document.getElementById('effProposed').textContent = (proposed.protocol_efficiency * 100).toFixed(0) + '%';
            
            setTaskCompleted(4);
        }
    } catch (error) {
        console.error('Error in protocol metrics analysis:', error);
    }
}

function displayAnalysisPath(elementId, path) {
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
