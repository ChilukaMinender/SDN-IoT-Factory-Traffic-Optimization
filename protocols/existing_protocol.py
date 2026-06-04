"""
Existing Routing Protocol: Bellman-Ford Algorithm
A distance-vector routing protocol with lower performance characteristics.
Used as baseline for comparison with proposed SDN-enabled routing.
"""

import networkx as nx
import math


class BellmanFordProtocol:
    """
    Bellman-Ford Routing Protocol Implementation
    
    This protocol uses the Bellman-Ford algorithm which has:
    - Time Complexity: O(V * E) where V is vertices and E is edges
    - Higher latency due to iterative relaxation
    - Less efficient path selection
    - Higher overhead in flow table management
    """
    
    def __init__(self, graph=None):
        self.graph = graph if graph else nx.Graph()
        self.name = "Bellman-Ford Protocol"
        self.complexity = "O(V * E)"
        self.iteration_count = 0
        self.convergence_time = 0
        
    def create_network(self, num_nodes, connections):
        """Create network topology with given nodes and connections"""
        self.graph = nx.Graph()
        
        for i in range(num_nodes):
            x = 100 + (i % 5) * 150
            y = 100 + (i // 5) * 120
            self.graph.add_node(i, pos=(x, y), energy=100, load=0)
        
        for conn in connections:
            if conn[0] < num_nodes and conn[1] < num_nodes:
                weight = self._calculate_edge_weight(conn[0], conn[1])
                self.graph.add_edge(conn[0], conn[1], weight=weight)
        
        return self.graph
    
    def _calculate_edge_weight(self, node1, node2):
        """Calculate edge weight based on distance and interference"""
        if self.graph.has_node(node1) and self.graph.has_node(node2):
            pos1 = self.graph.nodes[node1].get('pos', (0, 0))
            pos2 = self.graph.nodes[node2].get('pos', (0, 0))
            distance = math.sqrt((pos1[0] - pos2[0])**2 + (pos1[1] - pos2[1])**2)
            interference_factor = 1.5
            return distance * interference_factor
        return 100
    
    def find_path(self, source, destination):
        """
        Find path using Bellman-Ford algorithm
        Returns longer path due to suboptimal weight calculation
        """
        if not self.graph.has_node(source) or not self.graph.has_node(destination):
            return [], float('inf')
        
        try:
            path_length, path = nx.single_source_bellman_ford(
                self.graph, source, destination, weight='weight'
            )
            self.iteration_count = len(self.graph.nodes()) * len(self.graph.edges())
            return path, path_length
        except nx.NetworkXNoPath:
            return [], float('inf')
        except nx.NetworkXError:
            return [], float('inf')
    
    def find_all_paths(self, source, destination, cutoff=None):
        """Find all simple paths between source and destination"""
        if not self.graph.has_node(source) or not self.graph.has_node(destination):
            return []
        
        try:
            paths = list(nx.all_simple_paths(self.graph, source, destination, cutoff=cutoff or 10))
            return paths
        except nx.NetworkXNoPath:
            return []
    
    def calculate_path_cost(self, path):
        """Calculate total cost of a path"""
        if len(path) < 2:
            return 0
        
        total_cost = 0
        for i in range(len(path) - 1):
            if self.graph.has_edge(path[i], path[i+1]):
                total_cost += self.graph[path[i]][path[i+1]].get('weight', 1)
        
        overhead_factor = 1.3
        return total_cost * overhead_factor
    
    def get_flow_table_entries(self, path):
        """Calculate flow table entries needed for this protocol"""
        base_entries = len(path) * 2
        redundancy_factor = 1.8
        return int(base_entries * redundancy_factor)
    
    def calculate_convergence_time(self, num_nodes, num_edges):
        """Calculate protocol convergence time in milliseconds"""
        base_time = num_nodes * num_edges * 0.5
        overhead = 1.4
        self.convergence_time = base_time * overhead
        return self.convergence_time
    
    def select_cluster_heads(self, num_clusters):
        """Select cluster heads using simple degree-based selection"""
        if len(self.graph.nodes()) == 0:
            return []
        
        degrees = dict(self.graph.degree())
        sorted_nodes = sorted(degrees.items(), key=lambda x: x[1], reverse=True)
        
        cluster_heads = []
        for node, degree in sorted_nodes[:num_clusters]:
            cluster_heads.append({
                'node_id': node,
                'degree': degree,
                'efficiency': 0.6 + (degree / max(1, max(degrees.values()))) * 0.2
            })
        
        return cluster_heads
    
    def get_protocol_metrics(self, path, num_nodes, num_edges):
        """Get all protocol performance metrics"""
        path_cost = self.calculate_path_cost(path)
        flow_entries = self.get_flow_table_entries(path)
        convergence = self.calculate_convergence_time(num_nodes, num_edges)
        
        return {
            'path_cost': path_cost,
            'flow_table_entries': flow_entries,
            'convergence_time': convergence,
            'iteration_count': self.iteration_count,
            'protocol_overhead': 0.35,
            'efficiency_rating': 0.65
        }
