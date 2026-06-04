"""
Performance Metrics Measurement Class
Calculates Flow Table Utilization, Interference Ratio, SNR, and Packet Error Rate
Based on network parameters and routing protocol performance.
"""

import math


class PerformanceMetrics:
    """
    Performance Metrics Calculator for SDN-enabled IoT Networks
    
    Metrics Calculated:
    - Flow Table Utilization (FTU)
    - Interference Ratio (IR)
    - Signal-to-Noise Ratio (SNR)
    - Packet Error Rate (PER)
    """
    
    def __init__(self):
        self.metrics_history = []
    
    def calculate_flow_table_utilization(self, flow_entries, max_table_size, protocol_overhead):
        """
        Calculate Flow Table Utilization
        
        FTU = (flow_entries * (1 + protocol_overhead)) / max_table_size * 100
        
        Lower values indicate better performance (less table space used)
        """
        if max_table_size <= 0:
            return 100.0
        
        effective_entries = flow_entries * (1 + protocol_overhead)
        ftu = (effective_entries / max_table_size) * 100
        return min(100.0, round(ftu, 2))
    
    def calculate_interference_ratio(self, num_nodes, transmission_power, 
                                     channel_bandwidth, path_length, node_density):
        """
        Calculate Interference Ratio
        
        IR = (P_interference / P_signal) based on network parameters
        
        Factors:
        - Number of concurrent transmissions
        - Transmission power
        - Channel bandwidth
        - Path length
        - Node density
        
        Lower values indicate better performance
        """
        if channel_bandwidth <= 0 or transmission_power <= 0:
            return 1.0
        
        base_interference = (num_nodes * node_density) / 100
        
        power_factor = transmission_power / 100
        
        bandwidth_factor = 20 / channel_bandwidth
        
        path_factor = 1 + (path_length * 0.05)
        
        interference_ratio = base_interference * power_factor * bandwidth_factor * path_factor
        
        return round(min(1.0, max(0.01, interference_ratio)), 4)
    
    def calculate_snr(self, transmission_power, distance, noise_floor, 
                      interference_ratio, frequency):
        """
        Calculate Signal-to-Noise Ratio in dB
        
        SNR = P_signal - P_noise - P_interference
        
        Using simplified path loss model:
        P_received = P_transmitted - Path_Loss
        Path_Loss = 20*log10(d) + 20*log10(f) - 147.55
        
        Higher values indicate better performance
        """
        if distance <= 0:
            distance = 1
        
        path_loss = 20 * math.log10(distance) + 20 * math.log10(frequency) - 147.55
        
        received_power = transmission_power - path_loss
        
        interference_noise = 10 * math.log10(max(0.001, interference_ratio)) + noise_floor
        
        snr = received_power - interference_noise
        
        return round(max(-10, min(50, snr)), 2)
    
    def calculate_packet_error_rate(self, snr, packet_size, modulation_order, 
                                     coding_rate, protocol_efficiency):
        """
        Calculate Packet Error Rate
        
        PER = 1 - (1 - BER)^packet_size
        
        BER is derived from SNR using approximation for QAM modulation
        
        Lower values indicate better performance
        """
        snr_linear = 10 ** (snr / 10)
        
        ber = 0.5 * math.erfc(math.sqrt(snr_linear / (2 * modulation_order)))
        
        ber = ber / coding_rate
        
        ber = ber * (1 - protocol_efficiency + 0.5)
        
        per = 1 - ((1 - ber) ** packet_size)
        
        return round(max(0.0001, min(1.0, per)), 6)
    
    def calculate_all_metrics(self, params, protocol_type='existing'):
        """
        Calculate all performance metrics based on input parameters
        
        params should include:
        - num_nodes: Number of nodes in network
        - transmission_power: Transmission power in dBm
        - channel_bandwidth: Channel bandwidth in MHz
        - path_length: Number of hops in path
        - node_density: Nodes per unit area
        - max_table_size: Maximum flow table entries
        - flow_entries: Current flow table entries
        - noise_floor: Noise floor in dBm
        - frequency: Operating frequency in MHz
        - packet_size: Packet size in bits
        - modulation_order: Modulation order (2, 4, 16, 64, etc.)
        - coding_rate: Forward error correction rate
        """
        if protocol_type == 'existing':
            protocol_overhead = 0.35
            protocol_efficiency = 0.65
            distance_factor = 1.3
        else:
            protocol_overhead = 0.15
            protocol_efficiency = 0.92
            distance_factor = 0.85
        
        ftu = self.calculate_flow_table_utilization(
            params.get('flow_entries', 10),
            params.get('max_table_size', 1000),
            protocol_overhead
        )
        
        ir = self.calculate_interference_ratio(
            params.get('num_nodes', 20),
            params.get('transmission_power', 20),
            params.get('channel_bandwidth', 20),
            params.get('path_length', 5),
            params.get('node_density', 0.5)
        )
        
        if protocol_type == 'existing':
            ir = ir * 1.4
        else:
            ir = ir * 0.7
        ir = min(1.0, ir)
        
        avg_distance = params.get('path_length', 5) * 50 * distance_factor
        
        snr = self.calculate_snr(
            params.get('transmission_power', 20),
            avg_distance,
            params.get('noise_floor', -90),
            ir,
            params.get('frequency', 2400)
        )
        
        per = self.calculate_packet_error_rate(
            snr,
            params.get('packet_size', 1024),
            params.get('modulation_order', 16),
            params.get('coding_rate', 0.75),
            protocol_efficiency
        )
        
        metrics = {
            'flow_table_utilization': ftu,
            'interference_ratio': round(ir, 4),
            'signal_to_noise_ratio': snr,
            'packet_error_rate': per,
            'protocol_overhead': protocol_overhead,
            'protocol_efficiency': protocol_efficiency
        }
        
        self.metrics_history.append({
            'params': params.copy(),
            'protocol_type': protocol_type,
            'metrics': metrics.copy()
        })
        
        return metrics
    
    def compare_protocols(self, params):
        """Compare existing and proposed protocol metrics"""
        existing_metrics = self.calculate_all_metrics(params, 'existing')
        proposed_metrics = self.calculate_all_metrics(params, 'proposed')
        
        improvements = {
            'flow_table_utilization': round(
                ((existing_metrics['flow_table_utilization'] - proposed_metrics['flow_table_utilization']) 
                 / max(0.01, existing_metrics['flow_table_utilization'])) * 100, 2
            ),
            'interference_ratio': round(
                ((existing_metrics['interference_ratio'] - proposed_metrics['interference_ratio']) 
                 / max(0.0001, existing_metrics['interference_ratio'])) * 100, 2
            ),
            'signal_to_noise_ratio': round(
                ((proposed_metrics['signal_to_noise_ratio'] - existing_metrics['signal_to_noise_ratio']) 
                 / max(0.01, abs(existing_metrics['signal_to_noise_ratio']))) * 100, 2
            ),
            'packet_error_rate': round(
                ((existing_metrics['packet_error_rate'] - proposed_metrics['packet_error_rate']) 
                 / max(0.000001, existing_metrics['packet_error_rate'])) * 100, 2
            )
        }
        
        return {
            'existing': existing_metrics,
            'proposed': proposed_metrics,
            'improvements': improvements
        }
    
    def generate_performance_data(self, base_params, param_name, param_values, protocol_type):
        """Generate performance data for varying a single parameter"""
        results = []
        
        for value in param_values:
            params = base_params.copy()
            params[param_name] = value
            metrics = self.calculate_all_metrics(params, protocol_type)
            results.append({
                'param_value': value,
                **metrics
            })
        
        return results
