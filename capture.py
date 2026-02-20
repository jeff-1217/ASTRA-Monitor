from scapy.all import sniff
from datetime import datetime
from collections import deque
import threading

class NetworkCapture:
    def __init__(self, max_packets=1000):
        self.packets = deque(maxlen=max_packets)
        self.is_capturing = False
        self.thread = None
        self.max_packets = max_packets

    def start_capture(self):
        if self.is_capturing:
            return
        self.is_capturing = True
        self.thread = threading.Thread(target=self._capture_loop)
        self.thread.start()

    def _capture_loop(self):
        def process_packet(packet):
            pkt_info = {
                'timestamp': datetime.now().isoformat(),
                'src_mac': getattr(packet, 'src', ''),
                'dst_mac': getattr(packet, 'dst', ''),
                'protocol': getattr(packet, 'proto', ''),
                'size': len(packet)
            }
            self.packets.append(pkt_info)
        sniff(prn=process_packet, store=False, stop_filter=lambda x: not self.is_capturing)

    def stop_capture(self):
        self.is_capturing = False
        if self.thread:
            self.thread.join()

    def get_recent_packets(self, seconds=5):
        cutoff = datetime.now().timestamp() - seconds
        return [p for p in self.packets 
                if datetime.fromisoformat(p['timestamp']).timestamp() > cutoff]