let comparisonCharts = {};

document.addEventListener('DOMContentLoaded', function() {
    loadComparisonData();
});

function showCmpTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(tabId).classList.add('active');
    event.target.classList.add('active');
}

function getComparisonParams() {
    return {
        num_nodes: parseInt(document.getElementById('cmpNumNodes').value),
        transmission_power: parseFloat(document.getElementById('cmpTransPower').value),
        channel_bandwidth: parseFloat(document.getElementById('cmpBandwidth').value),
        path_length: parseInt(document.getElementById('cmpPathLength').value),
        node_density: parseFloat(document.getElementById('cmpNodeDensity').value),
        packet_size: parseInt(document.getElementById('cmpPacketSize').value),
        max_table_size: 1000,
        flow_entries: 10,
        noise_floor: -90,
        frequency: 2400,
        modulation_order: 16,
        coding_rate: 0.75
    };
}

function runComparison() {
    const params = getComparisonParams();
    
    fetch('/api/performance-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            displayComparisonResults(data.comparison);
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
            createComparisonCharts(data.results);
            populateComparisonTables(data.results);
        }
    })
    .catch(error => console.error('Error:', error));
}

function displayComparisonResults(comparison) {
    document.getElementById('comparisonMetrics').style.display = 'block';
    document.getElementById('improvementCard').style.display = 'block';
    
    const existing = comparison.existing;
    const proposed = comparison.proposed;
    const improvements = comparison.improvements;
    
    document.getElementById('cmpExFTU').textContent = existing.flow_table_utilization.toFixed(2);
    document.getElementById('cmpExIR').textContent = existing.interference_ratio.toFixed(4);
    document.getElementById('cmpExSNR').textContent = existing.signal_to_noise_ratio.toFixed(2);
    document.getElementById('cmpExPER').textContent = existing.packet_error_rate.toFixed(6);
    
    document.getElementById('cmpPrFTU').textContent = proposed.flow_table_utilization.toFixed(2);
    document.getElementById('cmpPrIR').textContent = proposed.interference_ratio.toFixed(4);
    document.getElementById('cmpPrSNR').textContent = proposed.signal_to_noise_ratio.toFixed(2);
    document.getElementById('cmpPrPER').textContent = proposed.packet_error_rate.toFixed(6);
    
    const tableBody = document.getElementById('improvementTable');
    tableBody.innerHTML = '';
    
    const metrics = [
        { name: 'Flow Table Utilization', ex: existing.flow_table_utilization, pr: proposed.flow_table_utilization, imp: improvements.flow_table_utilization, unit: '%', lower: true },
        { name: 'Interference Ratio', ex: existing.interference_ratio, pr: proposed.interference_ratio, imp: improvements.interference_ratio, unit: '', lower: true },
        { name: 'Signal-to-Noise Ratio', ex: existing.signal_to_noise_ratio, pr: proposed.signal_to_noise_ratio, imp: improvements.signal_to_noise_ratio, unit: ' dB', lower: false },
        { name: 'Packet Error Rate', ex: existing.packet_error_rate, pr: proposed.packet_error_rate, imp: improvements.packet_error_rate, unit: '', lower: true }
    ];
    
    metrics.forEach(m => {
        const isBetter = m.imp > 0;
        const badgeClass = isBetter ? 'badge-better' : 'badge-worse';
        const badgeText = isBetter ? 'Better' : 'Worse';
        const impClass = isBetter ? 'improvement-positive' : 'improvement-negative';
        const impText = isBetter ? `+${m.imp.toFixed(2)}%` : `${m.imp.toFixed(2)}%`;
        
        tableBody.innerHTML += `
            <tr>
                <td>${m.name}</td>
                <td>${m.ex.toFixed(m.name === 'Packet Error Rate' ? 6 : (m.name === 'Interference Ratio' ? 4 : 2))}${m.unit}</td>
                <td>${m.pr.toFixed(m.name === 'Packet Error Rate' ? 6 : (m.name === 'Interference Ratio' ? 4 : 2))}${m.unit}</td>
                <td class="${impClass}">${impText}</td>
                <td><span class="comparison-badge ${badgeClass}">${badgeText}</span></td>
            </tr>
        `;
    });
}

function loadComparisonData() {
    const params = getComparisonParams();
    
    fetch('/api/varying-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            createComparisonCharts(data.results);
            populateComparisonTables(data.results);
        }
    })
    .catch(error => console.error('Error:', error));
}

function createComparisonCharts(results) {
    createNodeComparisonCharts(results.num_nodes);
    createPowerComparisonCharts(results.transmission_power);
    createBandwidthComparisonCharts(results.channel_bandwidth);
    createPathComparisonCharts(results.path_length);
}

function createNodeComparisonCharts(data) {
    const labels = data.values;
    const existing = data.existing;
    const proposed = data.proposed;
    
    destroyCharts(['cmpNodesChart1', 'cmpNodesChart2', 'cmpNodesChart3', 'cmpNodesChart4']);
    
    comparisonCharts.cmpNodesChart1 = new Chart(document.getElementById('cmpNodesChart1'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing FTU',
                data: existing.map(d => d.flow_table_utilization),
                borderColor: '#9e9e9e',
                tension: 0.4
            }, {
                label: 'Proposed FTU',
                data: proposed.map(d => d.flow_table_utilization),
                borderColor: '#4caf50',
                tension: 0.4
            }]
        },
        options: getChartOptions('Flow Table Utilization vs Nodes')
    });
    
    comparisonCharts.cmpNodesChart2 = new Chart(document.getElementById('cmpNodesChart2'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing IR',
                data: existing.map(d => d.interference_ratio),
                borderColor: '#9e9e9e',
                tension: 0.4
            }, {
                label: 'Proposed IR',
                data: proposed.map(d => d.interference_ratio),
                borderColor: '#4caf50',
                tension: 0.4
            }]
        },
        options: getChartOptions('Interference Ratio vs Nodes')
    });
    
    comparisonCharts.cmpNodesChart3 = new Chart(document.getElementById('cmpNodesChart3'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing SNR',
                data: existing.map(d => d.signal_to_noise_ratio),
                borderColor: '#9e9e9e',
                tension: 0.4
            }, {
                label: 'Proposed SNR',
                data: proposed.map(d => d.signal_to_noise_ratio),
                borderColor: '#4caf50',
                tension: 0.4
            }]
        },
        options: getChartOptions('SNR vs Nodes')
    });
    
    comparisonCharts.cmpNodesChart4 = new Chart(document.getElementById('cmpNodesChart4'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing PER',
                data: existing.map(d => d.packet_error_rate),
                borderColor: '#9e9e9e',
                tension: 0.4
            }, {
                label: 'Proposed PER',
                data: proposed.map(d => d.packet_error_rate),
                borderColor: '#4caf50',
                tension: 0.4
            }]
        },
        options: getChartOptions('PER vs Nodes')
    });
}

function createPowerComparisonCharts(data) {
    const labels = data.values.map(v => v + ' dBm');
    const existing = data.existing;
    const proposed = data.proposed;
    
    destroyCharts(['cmpPowerChart1', 'cmpPowerChart2', 'cmpPowerChart3', 'cmpPowerChart4']);
    
    comparisonCharts.cmpPowerChart1 = new Chart(document.getElementById('cmpPowerChart1'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing FTU',
                data: existing.map(d => d.flow_table_utilization),
                backgroundColor: 'rgba(158, 158, 158, 0.7)'
            }, {
                label: 'Proposed FTU',
                data: proposed.map(d => d.flow_table_utilization),
                backgroundColor: 'rgba(76, 175, 80, 0.7)'
            }]
        },
        options: getChartOptions('FTU vs Power')
    });
    
    comparisonCharts.cmpPowerChart2 = new Chart(document.getElementById('cmpPowerChart2'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing IR',
                data: existing.map(d => d.interference_ratio),
                backgroundColor: 'rgba(158, 158, 158, 0.7)'
            }, {
                label: 'Proposed IR',
                data: proposed.map(d => d.interference_ratio),
                backgroundColor: 'rgba(76, 175, 80, 0.7)'
            }]
        },
        options: getChartOptions('IR vs Power')
    });
    
    comparisonCharts.cmpPowerChart3 = new Chart(document.getElementById('cmpPowerChart3'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing SNR',
                data: existing.map(d => d.signal_to_noise_ratio),
                backgroundColor: 'rgba(158, 158, 158, 0.7)'
            }, {
                label: 'Proposed SNR',
                data: proposed.map(d => d.signal_to_noise_ratio),
                backgroundColor: 'rgba(76, 175, 80, 0.7)'
            }]
        },
        options: getChartOptions('SNR vs Power')
    });
    
    comparisonCharts.cmpPowerChart4 = new Chart(document.getElementById('cmpPowerChart4'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing PER',
                data: existing.map(d => d.packet_error_rate),
                backgroundColor: 'rgba(158, 158, 158, 0.7)'
            }, {
                label: 'Proposed PER',
                data: proposed.map(d => d.packet_error_rate),
                backgroundColor: 'rgba(76, 175, 80, 0.7)'
            }]
        },
        options: getChartOptions('PER vs Power')
    });
}

function createBandwidthComparisonCharts(data) {
    const labels = data.values.map(v => v + ' MHz');
    const existing = data.existing;
    const proposed = data.proposed;
    
    destroyCharts(['cmpBandwidthChart1', 'cmpBandwidthChart2', 'cmpBandwidthChart3', 'cmpBandwidthChart4']);
    
    comparisonCharts.cmpBandwidthChart1 = new Chart(document.getElementById('cmpBandwidthChart1'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing FTU',
                data: existing.map(d => d.flow_table_utilization),
                borderColor: '#9e9e9e',
                fill: false,
                tension: 0.4
            }, {
                label: 'Proposed FTU',
                data: proposed.map(d => d.flow_table_utilization),
                borderColor: '#4caf50',
                fill: false,
                tension: 0.4
            }]
        },
        options: getChartOptions('FTU vs Bandwidth')
    });
    
    comparisonCharts.cmpBandwidthChart2 = new Chart(document.getElementById('cmpBandwidthChart2'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing IR',
                data: existing.map(d => d.interference_ratio),
                borderColor: '#9e9e9e',
                fill: false,
                tension: 0.4
            }, {
                label: 'Proposed IR',
                data: proposed.map(d => d.interference_ratio),
                borderColor: '#4caf50',
                fill: false,
                tension: 0.4
            }]
        },
        options: getChartOptions('IR vs Bandwidth')
    });
    
    comparisonCharts.cmpBandwidthChart3 = new Chart(document.getElementById('cmpBandwidthChart3'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing SNR',
                data: existing.map(d => d.signal_to_noise_ratio),
                borderColor: '#9e9e9e',
                fill: false,
                tension: 0.4
            }, {
                label: 'Proposed SNR',
                data: proposed.map(d => d.signal_to_noise_ratio),
                borderColor: '#4caf50',
                fill: false,
                tension: 0.4
            }]
        },
        options: getChartOptions('SNR vs Bandwidth')
    });
    
    comparisonCharts.cmpBandwidthChart4 = new Chart(document.getElementById('cmpBandwidthChart4'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing PER',
                data: existing.map(d => d.packet_error_rate),
                borderColor: '#9e9e9e',
                fill: false,
                tension: 0.4
            }, {
                label: 'Proposed PER',
                data: proposed.map(d => d.packet_error_rate),
                borderColor: '#4caf50',
                fill: false,
                tension: 0.4
            }]
        },
        options: getChartOptions('PER vs Bandwidth')
    });
}

function createPathComparisonCharts(data) {
    const labels = data.values.map(v => v + ' hops');
    const existing = data.existing;
    const proposed = data.proposed;
    
    destroyCharts(['cmpPathChart1', 'cmpPathChart2', 'cmpPathChart3', 'cmpPathChart4']);
    
    comparisonCharts.cmpPathChart1 = new Chart(document.getElementById('cmpPathChart1'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing FTU',
                data: existing.map(d => d.flow_table_utilization),
                borderColor: '#9e9e9e',
                tension: 0.4
            }, {
                label: 'Proposed FTU',
                data: proposed.map(d => d.flow_table_utilization),
                borderColor: '#4caf50',
                tension: 0.4
            }]
        },
        options: getChartOptions('FTU vs Path Length')
    });
    
    comparisonCharts.cmpPathChart2 = new Chart(document.getElementById('cmpPathChart2'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing IR',
                data: existing.map(d => d.interference_ratio),
                borderColor: '#9e9e9e',
                tension: 0.4
            }, {
                label: 'Proposed IR',
                data: proposed.map(d => d.interference_ratio),
                borderColor: '#4caf50',
                tension: 0.4
            }]
        },
        options: getChartOptions('IR vs Path Length')
    });
    
    comparisonCharts.cmpPathChart3 = new Chart(document.getElementById('cmpPathChart3'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing SNR',
                data: existing.map(d => d.signal_to_noise_ratio),
                borderColor: '#9e9e9e',
                tension: 0.4
            }, {
                label: 'Proposed SNR',
                data: proposed.map(d => d.signal_to_noise_ratio),
                borderColor: '#4caf50',
                tension: 0.4
            }]
        },
        options: getChartOptions('SNR vs Path Length')
    });
    
    comparisonCharts.cmpPathChart4 = new Chart(document.getElementById('cmpPathChart4'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Existing PER',
                data: existing.map(d => d.packet_error_rate),
                borderColor: '#9e9e9e',
                tension: 0.4
            }, {
                label: 'Proposed PER',
                data: proposed.map(d => d.packet_error_rate),
                borderColor: '#4caf50',
                tension: 0.4
            }]
        },
        options: getChartOptions('PER vs Path Length')
    });
}

function getChartOptions(title) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            title: { display: true, text: title },
            legend: { position: 'bottom' }
        }
    };
}

function destroyCharts(chartIds) {
    chartIds.forEach(id => {
        if (comparisonCharts[id]) {
            comparisonCharts[id].destroy();
        }
    });
}

function populateComparisonTables(results) {
    populateCmpTable('cmpNodesTable', results.num_nodes);
    populateCmpTable('cmpPowerTable', results.transmission_power);
    populateCmpTable('cmpBandwidthTable', results.channel_bandwidth);
    populateCmpTable('cmpPathTable', results.path_length);
}

function populateCmpTable(tableId, data) {
    const tbody = document.querySelector(`#${tableId} tbody`);
    tbody.innerHTML = '';
    
    data.values.forEach((v, i) => {
        const ex = data.existing[i];
        const pr = data.proposed[i];
        
        tbody.innerHTML += `
            <tr>
                <td>${v}</td>
                <td>${ex.flow_table_utilization.toFixed(2)}</td>
                <td class="improvement-positive">${pr.flow_table_utilization.toFixed(2)}</td>
                <td>${ex.interference_ratio.toFixed(4)}</td>
                <td class="improvement-positive">${pr.interference_ratio.toFixed(4)}</td>
                <td>${ex.signal_to_noise_ratio.toFixed(2)}</td>
                <td class="improvement-positive">${pr.signal_to_noise_ratio.toFixed(2)}</td>
                <td>${ex.packet_error_rate.toFixed(6)}</td>
                <td class="improvement-positive">${pr.packet_error_rate.toFixed(6)}</td>
            </tr>
        `;
    });
}
