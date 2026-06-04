"""
Smart Factory Network Traffic Optimization
SDN-enabled IoT Network Routing Simulation
Flask Web Application with TinyDB + SQLite3 for auth (username support)
"""

from flask import Flask, render_template, request, jsonify, redirect, url_for, session, flash
from tinydb import TinyDB, Query
import sqlite3
import math
import os
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps

from protocols.existing_protocol import BellmanFordProtocol
from protocols.proposed_protocol import AStarSDNProtocol
from metrics.performance_metrics import PerformanceMetrics

# =========================
# App Config
# =========================
app = Flask(__name__)
app.secret_key = os.environ.get('SESSION_SECRET', 'dev-secret-key')

# -------------------------
# TinyDB Setup for Simulation Data
# -------------------------
db = TinyDB('network_data.json')
simulations_table = db.table('simulations')
results_table = db.table('results')

# -------------------------
# SQLite3 Setup for Auth (with username)
# -------------------------
DB_FILE = "auth.db"

def init_sqlite_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

init_sqlite_db()

def get_user_by_email(email):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email=?", (email,))
    user = cursor.fetchone()
    conn.close()
    return user

def create_user(username, email, password):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("INSERT INTO users (username, email, password) VALUES (?, ?, ?)", (username, email, password))
    conn.commit()
    conn.close()

# -------------------------
# Protocols and Metrics
# -------------------------
existing_protocol = BellmanFordProtocol()
proposed_protocol = AStarSDNProtocol()
metrics_calculator = PerformanceMetrics()

# =========================
# Authentication
# =========================
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user' not in session:
            return redirect(url_for('auth'))
        return f(*args, **kwargs)
    return decorated_function

@app.route('/auth', methods=['GET', 'POST'])
def auth():
    """Login/Register Page using SQLite3 with username"""
    if request.method == 'POST':
        action = request.form.get('action')
        email = request.form.get('email')
        password = request.form.get('password')
        username = request.form.get('username')  # Only for registration

        user = get_user_by_email(email)

        if action == 'login':
            if user and check_password_hash(user[3], password):  # user[3] is password
                session['user'] = {'email': user[2], 'username': user[1]}  # store username in session
                return redirect(url_for('home'))
            else:
                flash('Invalid credentials!', 'danger')

        elif action == 'register':
            if user:
                flash('User already exists!', 'warning')
            else:
                hashed_pw = generate_password_hash(password)
                create_user(username, email, hashed_pw)
                flash('Registration successful! Please login.', 'success')
                return redirect(url_for('auth'))

    return render_template('auth.html')

@app.route('/logout')
@login_required
def logout():
    session.pop('user', None)
    flash('Logged out successfully.', 'success')
    return redirect(url_for('auth'))

# =========================
# Original Routes
# =========================
@app.route('/')
@login_required
def home():
    return render_template('home.html', user=session.get('user'))

@app.route('/simulation')
@login_required
def simulation():
    return render_template('simulation.html', user=session.get('user'))

@app.route('/analysis')
@login_required
def analysis():
    return render_template('analysis.html', user=session.get('user'))

@app.route('/existing-performance')
@login_required
def existing_performance():
    return render_template('existing_performance.html', user=session.get('user'))

@app.route('/proposed-performance')
@login_required
def proposed_performance():
    return render_template('proposed_performance.html', user=session.get('user'))

@app.route('/comparison')
@login_required
def comparison():
    return render_template('comparison.html', user=session.get('user'))

@app.route('/smart-factory')
@login_required
def smart_factory():
    return render_template('smart_factory.html', user=session.get('user'))

# =========================
# API Endpoints (TinyDB for Simulation Data)
# =========================
@app.route('/api/create-network', methods=['POST'])
@login_required
def create_network():
    data = request.json
    num_nodes = int(data.get('num_nodes', 20))
    num_nodes = max(5, min(num_nodes, 50))

    connections = generate_connections(num_nodes)
    positions = get_node_positions(num_nodes)

    existing_protocol.create_network(num_nodes, connections)
    proposed_protocol.create_network(num_nodes, connections)

    simulation_data = {
        'num_nodes': num_nodes,
        'connections': connections,
        'positions': positions
    }

    Simulation = Query()
    simulations_table.upsert(simulation_data, Simulation.num_nodes == num_nodes)

    return jsonify({
        'success': True,
        'num_nodes': num_nodes,
        'connections': connections,
        'positions': positions,
        'num_edges': len(connections)
    })

@app.route('/api/find-path', methods=['POST'])
@login_required
def find_path():
    data = request.json
    source = int(data.get('source', 0))
    destination = int(data.get('destination', 1))
    num_nodes = int(data.get('num_nodes', 20))

    connections = generate_connections(num_nodes)
    existing_protocol.create_network(num_nodes, connections)
    proposed_protocol.create_network(num_nodes, connections)

    # Initial paths
    existing_path, existing_cost = existing_protocol.find_path(source, destination)
    proposed_path, proposed_cost = proposed_protocol.find_path(source, destination)

    # Existing → Longest
    existing_all_paths = existing_protocol.find_all_paths(source, destination, cutoff=8)
    if existing_all_paths:
        existing_path = max(existing_all_paths, key=len)
        existing_cost = existing_protocol.calculate_path_cost(existing_path)

    # Proposed → Shortest
    proposed_all_paths = proposed_protocol.find_all_paths(source, destination, cutoff=8)
    if proposed_all_paths:
        proposed_path = min(proposed_all_paths, key=len)
        proposed_cost = proposed_protocol.calculate_path_cost(proposed_path)

    # Explored paths
    existing_explored_paths = []
    for p in existing_all_paths[:6]:
        cost = existing_protocol.calculate_path_cost(p)
        existing_explored_paths.append({'path': p, 'cost': round(cost, 2), 'hops': len(p)-1})
    existing_explored_paths.sort(key=lambda x: x['cost'])

    existing_metrics = existing_protocol.get_protocol_metrics(existing_path, num_nodes, len(connections))
    proposed_metrics = proposed_protocol.get_protocol_metrics(proposed_path, num_nodes, len(connections))

    return jsonify({
        'success': True,
        'existing': {
            'path': existing_path,
            'cost': round(existing_cost,2),
            'hops': len(existing_path)-1 if existing_path else 0,
            'metrics': existing_metrics,
            'explored_paths': existing_explored_paths,
            'paths_explored_count': len(existing_all_paths)
        },
        'proposed': {
            'path': proposed_path,
            'cost': round(proposed_cost,2),
            'hops': len(proposed_path)-1 if proposed_path else 0,
            'metrics': proposed_metrics
        }
    })

# -------------------------
# Keep your other TinyDB API endpoints unchanged
# (cluster-heads, performance-metrics, varying-metrics, all-paths)
@app.route('/api/cluster-heads', methods=['POST'])
@login_required
def get_cluster_heads():
    """API to get cluster heads from both protocols"""
    data = request.json
    num_clusters = int(data.get('num_clusters', 3))
    num_nodes = int(data.get('num_nodes', 20))
    
    connections = generate_connections(num_nodes)
    existing_protocol.create_network(num_nodes, connections)
    proposed_protocol.create_network(num_nodes, connections)
    
    existing_heads = existing_protocol.select_cluster_heads(num_clusters)
    proposed_heads = proposed_protocol.select_cluster_heads(num_clusters)
    
    return jsonify({
        'success': True,
        'existing': existing_heads,
        'proposed': proposed_heads
    })


@app.route('/api/performance-metrics', methods=['POST'])
@login_required
def calculate_performance():
    """API to calculate performance metrics"""
    data = request.json
    
    params = {
        'num_nodes': int(data.get('num_nodes', 20)),
        'transmission_power': float(data.get('transmission_power', 20)),
        'channel_bandwidth': float(data.get('channel_bandwidth', 20)),
        'path_length': int(data.get('path_length', 5)),
        'node_density': float(data.get('node_density', 0.5)),
        'max_table_size': int(data.get('max_table_size', 1000)),
        'flow_entries': int(data.get('flow_entries', 10)),
        'noise_floor': float(data.get('noise_floor', -90)),
        'frequency': float(data.get('frequency', 2400)),
        'packet_size': int(data.get('packet_size', 1024)),
        'modulation_order': int(data.get('modulation_order', 16)),
        'coding_rate': float(data.get('coding_rate', 0.75))
    }
    
    comparison = metrics_calculator.compare_protocols(params)
    
    Result = Query()
    results_table.insert({
        'params': params,
        'comparison': comparison
    })
    
    return jsonify({
        'success': True,
        'params': params,
        'comparison': comparison
    })


@app.route('/api/varying-metrics', methods=['POST'])
@login_required
def varying_metrics():
    """API to get metrics for varying input parameters"""
    data = request.json
    
    base_params = {
        'num_nodes': int(data.get('num_nodes', 20)),
        'transmission_power': float(data.get('transmission_power', 20)),
        'channel_bandwidth': float(data.get('channel_bandwidth', 20)),
        'path_length': int(data.get('path_length', 5)),
        'node_density': float(data.get('node_density', 0.5)),
        'max_table_size': int(data.get('max_table_size', 1000)),
        'flow_entries': int(data.get('flow_entries', 10)),
        'noise_floor': float(data.get('noise_floor', -90)),
        'frequency': float(data.get('frequency', 2400)),
        'packet_size': int(data.get('packet_size', 1024)),
        'modulation_order': int(data.get('modulation_order', 16)),
        'coding_rate': float(data.get('coding_rate', 0.75))
    }
    
    param_ranges = {
        'num_nodes': [10, 15, 20, 25, 30, 35, 40],
        'transmission_power': [10, 15, 20, 25, 30],
        'channel_bandwidth': [10, 15, 20, 25, 30],
        'path_length': [2, 4, 6, 8, 10],
        'node_density': [0.2, 0.4, 0.6, 0.8, 1.0]
    }
    
    results = {}
    
    for param_name, param_values in param_ranges.items():
        existing_data = metrics_calculator.generate_performance_data(
            base_params, param_name, param_values, 'existing'
        )
        proposed_data = metrics_calculator.generate_performance_data(
            base_params, param_name, param_values, 'proposed'
        )
        results[param_name] = {
            'values': param_values,
            'existing': existing_data,
            'proposed': proposed_data
        }
    
    return jsonify({
        'success': True,
        'base_params': base_params,
        'results': results
    })


@app.route('/api/all-paths', methods=['POST'])
@login_required
def get_all_paths():
    """API to get all possible paths between source and destination"""
    data = request.json
    source = int(data.get('source', 0))
    destination = int(data.get('destination', 1))
    num_nodes = int(data.get('num_nodes', 20))
    
    connections = generate_connections(num_nodes)
    proposed_protocol.create_network(num_nodes, connections)
    
    all_paths = proposed_protocol.find_all_paths(source, destination, cutoff=6)
    
    path_details = []
    for path in all_paths[:10]:
        cost = proposed_protocol.calculate_path_cost(path)
        path_details.append({
            'path': path,
            'hops': len(path) - 1,
            'cost': round(cost, 2)
        })
    
    path_details.sort(key=lambda x: x['cost'])
    
    return jsonify({
        'success': True,
        'paths': path_details,
        'total_paths': len(all_paths)
    })
# ... (copy your existing implementations here)
# -------------------------

# =========================
# Helper Functions
# =========================
def generate_connections(num_nodes):
    connections = []
    for i in range(num_nodes):
        for j in range(i+1, num_nodes):
            if abs(i-j)<=3 or (i%5==j%5) or (i//5==j//5):
                connections.append((i,j))
    return connections

def get_node_positions(num_nodes):
    canvas_width = 850
    canvas_height = 500
    padding = 50
    cols = int(math.ceil(math.sqrt(num_nodes*canvas_width/canvas_height)))
    rows = int(math.ceil(num_nodes/cols))
    cell_width = (canvas_width - 2*padding)/max(1, cols-1) if cols>1 else 0
    cell_height = (canvas_height - 2*padding)/max(1, rows-1) if rows>1 else 0
    positions=[]
    for i in range(num_nodes):
        col=i%cols
        row=i//cols
        x = padding + col*cell_width if cols>1 else canvas_width/2
        y = padding + row*cell_height if rows>1 else canvas_height/2
        positions.append({'id': i, 'x': int(x), 'y': int(y)})
    return positions

# =========================
# Run App
# =========================
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
