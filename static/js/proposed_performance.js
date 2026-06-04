let proposedCharts = {};

document.addEventListener('DOMContentLoaded', function() {
    loadProposedPerformanceData();
});

function showTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(tabId).classList.add('active');
    event.target.classList.add('active');
}

function getProposedParams() {
    return {
        num_nodes: parseInt(document.getElementById('prNumNodes').value),
        transmission_power: parseFloat(document.getElementById('prTransPower').value),
        channel_bandwidth: parseFloat(document.getElementById('prBandwidth').value),
        path_length: parseInt(document.getElementById('prPathLength').value),
        node_density: parseFloat(document.getElementById('prNodeDensity').value),
        packet_size: parseInt(document.getElementById('prPacketSize').value),
        max_table_size: 1000,
        flow_entries: 10,
        noise_floor: -90,
        frequency: 2400,
        modulation_order: 16,
        coding_rate: 0.75
    };
}

function calculateProposedPerformance() {
    const params = getProposedParams();
    
    fetch('/api/performance-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            document.getElementById('proposedResults').style.display = 'block';
            
            const metrics = data.comparison.proposed;
            document.getElementById('prFTU').textContent = metrics.flow_table_utilization.toFixed(2);
            document.getElementById('prIR').textContent = metrics.interference_ratio.toFixed(4);
            document.getElementById('prSNR').textContent = metrics.signal_to_noise_ratio.toFixed(2);
            document.getElementById('prPER').textContent = metrics.packet_error_rate.toFixed(6);
        }
    })
    .catch(error => console.error('Error:', error));
    
    fetch('/api/varying-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            createProposedCharts(data.results);
            populateProposedTables(data.results);
        }
    })
    .catch(error => console.error('Error:', error));
}

function loadProposedPerformanceData() {
    const params = getProposedParams();
    
    fetch('/api/varying-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            createProposedCharts(data.results);
            populateProposedTables(data.results);
        }
    })
    .catch(error => console.error('Error:', error));
}

function createProposedCharts(results) {
    createProposedNodeCharts(results.num_nodes);
    createProposedPowerCharts(results.transmission_power);
    createProposedBandwidthCharts(results.channel_bandwidth);
    createProposedPathCharts(results.path_length);
}

function createProposedNodeCharts(data) {
    const labels = data.values;
    const proposedData = data.proposed;
    
    if (proposedCharts.nodesChart1) proposedCharts.nodesChart1.destroy();
    if (proposedCharts.nodesChart2) proposedCharts.nodesChart2.destroy();
    
    proposedCharts.nodesChart1 = new Chart(document.getElementById('prNodesChart1'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Flow Table Utilization (%)',
                data: proposedData.map(d => d.flow_table_utilization),
                borderColor: '#4caf50',
                backgroundColor: 'rgba(76, 175, 80, 0.1)',
                fill: true,
                tension: 0.4
            }, {
                label: 'Interference Ratio',
                data: proposedData.map(d => d.interference_ratio * 100),
                borderColor: '#8bc34a',
                backgroundColor: 'rgba(139, 195, 74, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'FTU and IR vs Nodes (Proposed)' } }
        }
    });
    
    proposedCharts.nodesChart2 = new Chart(document.getElementById('prNodesChart2'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'SNR (dB)',
                data: proposedData.map(d => d.signal_to_noise_ratio),
                borderColor: '#00bcd4',
                backgroundColor: 'rgba(0, 188, 212, 0.1)',
                fill: true,
                tension: 0.4
            }, {
                label: 'PER (x1000)',
                data: proposedData.map(d => d.packet_error_rate * 1000),
                borderColor: '#009688',
                backgroundColor: 'rgba(0, 150, 136, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'SNR and PER vs Nodes (Proposed)' } }
        }
    });
}

function createProposedPowerCharts(data) {
    const labels = data.values;
    const proposedData = data.proposed;
    
    if (proposedCharts.powerChart1) proposedCharts.powerChart1.destroy();
    if (proposedCharts.powerChart2) proposedCharts.powerChart2.destroy();
    
    proposedCharts.powerChart1 = new Chart(document.getElementById('prPowerChart1'), {
        type: 'bar',
        data: {
            labels: labels.map(v => v + ' dBm'),
            datasets: [{
                label: 'Flow Table Utilization (%)',
                data: proposedData.map(d => d.flow_table_utilization),
                backgroundColor: 'rgba(76, 175, 80, 0.7)',
                borderColor: '#4caf50',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'FTU vs Power (Proposed)' } }
        }
    });
    
    proposedCharts.powerChart2 = new Chart(document.getElementById('prPowerChart2'), {
        type: 'bar',
        data: {
            labels: labels.map(v => v + ' dBm'),
            datasets: [{
                label: 'SNR (dB)',
                data: proposedData.map(d => d.signal_to_noise_ratio),
                backgroundColor: 'rgba(0, 188, 212, 0.7)',
                borderColor: '#00bcd4',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'SNR vs Power (Proposed)' } }
        }
    });
}

function createProposedBandwidthCharts(data) {
    const labels = data.values;
    const proposedData = data.proposed;
    
    if (proposedCharts.bandwidthChart1) proposedCharts.bandwidthChart1.destroy();
    if (proposedCharts.bandwidthChart2) proposedCharts.bandwidthChart2.destroy();
    
    proposedCharts.bandwidthChart1 = new Chart(document.getElementById('prBandwidthChart1'), {
        type: 'line',
        data: {
            labels: labels.map(v => v + ' MHz'),
            datasets: [{
                label: 'Interference Ratio',
                data: proposedData.map(d => d.interference_ratio),
                borderColor: '#8bc34a',
                backgroundColor: 'rgba(139, 195, 74, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'IR vs Bandwidth (Proposed)' } }
        }
    });
    
    proposedCharts.bandwidthChart2 = new Chart(document.getElementById('prBandwidthChart2'), {
        type: 'line',
        data: {
            labels: labels.map(v => v + ' MHz'),
            datasets: [{
                label: 'Packet Error Rate',
                data: proposedData.map(d => d.packet_error_rate),
                borderColor: '#009688',
                backgroundColor: 'rgba(0, 150, 136, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'PER vs Bandwidth (Proposed)' } }
        }
    });
}

function createProposedPathCharts(data) {
    const labels = data.values;
    const proposedData = data.proposed;
    
    if (proposedCharts.pathChart1) proposedCharts.pathChart1.destroy();
    if (proposedCharts.pathChart2) proposedCharts.pathChart2.destroy();
    
    proposedCharts.pathChart1 = new Chart(document.getElementById('prPathChart1'), {
        type: 'line',
        data: {
            labels: labels.map(v => v + ' hops'),
            datasets: [{
                label: 'Flow Table Utilization (%)',
                data: proposedData.map(d => d.flow_table_utilization),
                borderColor: '#4caf50',
                fill: false,
                tension: 0.4
            }, {
                label: 'Interference Ratio (x100)',
                data: proposedData.map(d => d.interference_ratio * 100),
                borderColor: '#8bc34a',
                fill: false,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'FTU and IR vs Path Length (Proposed)' } }
        }
    });
    
    proposedCharts.pathChart2 = new Chart(document.getElementById('prPathChart2'), {
        type: 'line',
        data: {
            labels: labels.map(v => v + ' hops'),
            datasets: [{
                label: 'SNR (dB)',
                data: proposedData.map(d => d.signal_to_noise_ratio),
                borderColor: '#00bcd4',
                fill: false,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'SNR vs Path Length (Proposed)' } }
        }
    });
}

function populateProposedTables(results) {
    populateTable('prNodesTable', results.num_nodes.proposed, results.num_nodes.values);
    populateTable('prPowerTable', results.transmission_power.proposed, results.transmission_power.values);
    populateTable('prBandwidthTable', results.channel_bandwidth.proposed, results.channel_bandwidth.values);
    populateTable('prPathTable', results.path_length.proposed, results.path_length.values);
}

function populateTable(tableId, data, values) {
    const tbody = document.querySelector(`#${tableId} tbody`);
    tbody.innerHTML = '';
    
    data.forEach((d, i) => {
        tbody.innerHTML += `
            <tr>
                <td>${values[i]}</td>
                <td>${d.flow_table_utilization.toFixed(2)}</td>
                <td>${d.interference_ratio.toFixed(4)}</td>
                <td>${d.signal_to_noise_ratio.toFixed(2)}</td>
                <td>${d.packet_error_rate.toFixed(6)}</td>
            </tr>
        `;
    });
}
