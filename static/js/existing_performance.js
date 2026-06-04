let existingCharts = {};

document.addEventListener('DOMContentLoaded', function() {
    loadExistingPerformanceData();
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

function getExistingParams() {
    return {
        num_nodes: parseInt(document.getElementById('exNumNodes').value),
        transmission_power: parseFloat(document.getElementById('exTransPower').value),
        channel_bandwidth: parseFloat(document.getElementById('exBandwidth').value),
        path_length: parseInt(document.getElementById('exPathLength').value),
        node_density: parseFloat(document.getElementById('exNodeDensity').value),
        packet_size: parseInt(document.getElementById('exPacketSize').value),
        max_table_size: 1000,
        flow_entries: 10,
        noise_floor: -90,
        frequency: 2400,
        modulation_order: 16,
        coding_rate: 0.75
    };
}

function calculateExistingPerformance() {
    const params = getExistingParams();
    
    fetch('/api/performance-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            document.getElementById('existingResults').style.display = 'block';
            
            const metrics = data.comparison.existing;
            document.getElementById('exFTU').textContent = metrics.flow_table_utilization.toFixed(2);
            document.getElementById('exIR').textContent = metrics.interference_ratio.toFixed(4);
            document.getElementById('exSNR').textContent = metrics.signal_to_noise_ratio.toFixed(2);
            document.getElementById('exPER').textContent = metrics.packet_error_rate.toFixed(6);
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
            createExistingCharts(data.results);
            populateExistingTables(data.results);
        }
    })
    .catch(error => console.error('Error:', error));
}

function loadExistingPerformanceData() {
    const params = getExistingParams();
    
    fetch('/api/varying-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            createExistingCharts(data.results);
            populateExistingTables(data.results);
        }
    })
    .catch(error => console.error('Error:', error));
}

function createExistingCharts(results) {
    createExistingNodeCharts(results.num_nodes);
    createExistingPowerCharts(results.transmission_power);
    createExistingBandwidthCharts(results.channel_bandwidth);
    createExistingPathCharts(results.path_length);
}

function createExistingNodeCharts(data) {
    const labels = data.values;
    const existingData = data.existing;
    
    if (existingCharts.nodesChart1) existingCharts.nodesChart1.destroy();
    if (existingCharts.nodesChart2) existingCharts.nodesChart2.destroy();
    
    existingCharts.nodesChart1 = new Chart(document.getElementById('exNodesChart1'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Flow Table Utilization (%)',
                data: existingData.map(d => d.flow_table_utilization),
                borderColor: '#9e9e9e',
                backgroundColor: 'rgba(158, 158, 158, 0.1)',
                fill: true,
                tension: 0.4
            }, {
                label: 'Interference Ratio',
                data: existingData.map(d => d.interference_ratio * 100),
                borderColor: '#ff9800',
                backgroundColor: 'rgba(255, 152, 0, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'FTU and IR vs Nodes (Existing)' } }
        }
    });
    
    existingCharts.nodesChart2 = new Chart(document.getElementById('exNodesChart2'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'SNR (dB)',
                data: existingData.map(d => d.signal_to_noise_ratio),
                borderColor: '#2196f3',
                backgroundColor: 'rgba(33, 150, 243, 0.1)',
                fill: true,
                tension: 0.4
            }, {
                label: 'PER (x1000)',
                data: existingData.map(d => d.packet_error_rate * 1000),
                borderColor: '#f44336',
                backgroundColor: 'rgba(244, 67, 54, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'SNR and PER vs Nodes (Existing)' } }
        }
    });
}

function createExistingPowerCharts(data) {
    const labels = data.values;
    const existingData = data.existing;
    
    if (existingCharts.powerChart1) existingCharts.powerChart1.destroy();
    if (existingCharts.powerChart2) existingCharts.powerChart2.destroy();
    
    existingCharts.powerChart1 = new Chart(document.getElementById('exPowerChart1'), {
        type: 'bar',
        data: {
            labels: labels.map(v => v + ' dBm'),
            datasets: [{
                label: 'Flow Table Utilization (%)',
                data: existingData.map(d => d.flow_table_utilization),
                backgroundColor: 'rgba(158, 158, 158, 0.7)',
                borderColor: '#9e9e9e',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'FTU vs Power (Existing)' } }
        }
    });
    
    existingCharts.powerChart2 = new Chart(document.getElementById('exPowerChart2'), {
        type: 'bar',
        data: {
            labels: labels.map(v => v + ' dBm'),
            datasets: [{
                label: 'SNR (dB)',
                data: existingData.map(d => d.signal_to_noise_ratio),
                backgroundColor: 'rgba(33, 150, 243, 0.7)',
                borderColor: '#2196f3',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'SNR vs Power (Existing)' } }
        }
    });
}

function createExistingBandwidthCharts(data) {
    const labels = data.values;
    const existingData = data.existing;
    
    if (existingCharts.bandwidthChart1) existingCharts.bandwidthChart1.destroy();
    if (existingCharts.bandwidthChart2) existingCharts.bandwidthChart2.destroy();
    
    existingCharts.bandwidthChart1 = new Chart(document.getElementById('exBandwidthChart1'), {
        type: 'line',
        data: {
            labels: labels.map(v => v + ' MHz'),
            datasets: [{
                label: 'Interference Ratio',
                data: existingData.map(d => d.interference_ratio),
                borderColor: '#ff9800',
                backgroundColor: 'rgba(255, 152, 0, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'IR vs Bandwidth (Existing)' } }
        }
    });
    
    existingCharts.bandwidthChart2 = new Chart(document.getElementById('exBandwidthChart2'), {
        type: 'line',
        data: {
            labels: labels.map(v => v + ' MHz'),
            datasets: [{
                label: 'Packet Error Rate',
                data: existingData.map(d => d.packet_error_rate),
                borderColor: '#f44336',
                backgroundColor: 'rgba(244, 67, 54, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'PER vs Bandwidth (Existing)' } }
        }
    });
}

function createExistingPathCharts(data) {
    const labels = data.values;
    const existingData = data.existing;
    
    if (existingCharts.pathChart1) existingCharts.pathChart1.destroy();
    if (existingCharts.pathChart2) existingCharts.pathChart2.destroy();
    
    existingCharts.pathChart1 = new Chart(document.getElementById('exPathChart1'), {
        type: 'line',
        data: {
            labels: labels.map(v => v + ' hops'),
            datasets: [{
                label: 'Flow Table Utilization (%)',
                data: existingData.map(d => d.flow_table_utilization),
                borderColor: '#9e9e9e',
                fill: false,
                tension: 0.4
            }, {
                label: 'Interference Ratio (x100)',
                data: existingData.map(d => d.interference_ratio * 100),
                borderColor: '#ff9800',
                fill: false,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'FTU and IR vs Path Length (Existing)' } }
        }
    });
    
    existingCharts.pathChart2 = new Chart(document.getElementById('exPathChart2'), {
        type: 'line',
        data: {
            labels: labels.map(v => v + ' hops'),
            datasets: [{
                label: 'SNR (dB)',
                data: existingData.map(d => d.signal_to_noise_ratio),
                borderColor: '#2196f3',
                fill: false,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'SNR vs Path Length (Existing)' } }
        }
    });
}

function populateExistingTables(results) {
    populateTable('exNodesTable', results.num_nodes.existing, results.num_nodes.values);
    populateTable('exPowerTable', results.transmission_power.existing, results.transmission_power.values);
    populateTable('exBandwidthTable', results.channel_bandwidth.existing, results.channel_bandwidth.values);
    populateTable('exPathTable', results.path_length.existing, results.path_length.values);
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
