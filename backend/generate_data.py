# backend/generate_data.py
import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

# --- Config ---
NUM_NODES    = 50         # increased from 20
NUM_ROWS     = 1000       # more log rows
ATTACK_START = 600        # attack begins at row 600
ATTACK_NODES = ["N003", "N007", "N012", "N019", "N025", "N031", "N044"]

NODE_TYPES = ["CCTV", "microchip", "sensor", "router", "gateway", "firewall", "server"]
REGIONS    = ["Zone-Alpha", "Zone-Beta", "Zone-Gamma", "Zone-Delta", "Zone-Epsilon"]

# --- Generate node_registry.csv ---
node_ids = [f"N{str(i).zfill(3)}" for i in range(1, NUM_NODES + 1)]

# Place nodes in clusters per zone (more realistic layout)
zone_bounds = [
    (5,  5,  45, 45),   # Zone-Alpha: top-left
    (55, 5,  95, 45),   # Zone-Beta:  top-right
    (5,  55, 45, 95),   # Zone-Gamma: bottom-left
    (55, 55, 95, 95),   # Zone-Delta: bottom-right
    (30, 30, 70, 70),   # Zone-Epsilon: center
]

registry_rows = []
for i, nid in enumerate(node_ids):
    zone_idx = i % len(REGIONS)
    x1, y1, x2, y2 = zone_bounds[zone_idx]
    registry_rows.append({
        "node_id":   nid,
        "node_type": random.choice(NODE_TYPES),
        "region":    REGIONS[zone_idx],
        "x_coord":   round(random.uniform(x1, x2), 2),
        "y_coord":   round(random.uniform(y1, y2), 2),
    })

registry_df = pd.DataFrame(registry_rows)
registry_df.to_csv("data/node_registry.csv", index=False)
print(f"✅ node_registry.csv created — {len(registry_rows)} nodes")

# --- Generate system_log.csv ---
log_rows  = []
base_time = datetime(2024, 6, 1, 0, 0, 0)

for i in range(NUM_ROWS):
    timestamp    = base_time + timedelta(seconds=i * 2)
    sampled_nodes = random.sample(node_ids, min(8, NUM_NODES))  # 8 nodes per tick

    for nid in sampled_nodes:
        is_attack = (i >= ATTACK_START and nid in ATTACK_NODES)

        if is_attack:
            # Coordinated attack pattern
            response_time = round(random.gauss(750, 80),  2)
            cpu_load      = round(random.gauss(92,  4),   2)
            memory_usage  = round(random.uniform(88, 99), 2)
            request_count = random.randint(60, 120)
            status_code   = random.choice([500, 503, 429, 502])
        elif nid in ATTACK_NODES and i >= ATTACK_START - 50:
            # Pre-attack warmup (slightly elevated — harder to catch)
            response_time = round(random.gauss(200, 30),  2)
            cpu_load      = round(random.gauss(60,  10),  2)
            memory_usage  = round(random.uniform(55, 75), 2)
            request_count = random.randint(10, 25)
            status_code   = random.choice([200, 200, 200, 429])
        else:
            # Healthy baseline
            response_time = round(random.gauss(110, 15),  2)
            cpu_load      = round(random.gauss(38,  8),   2)
            memory_usage  = round(random.uniform(25, 65), 2)
            request_count = random.randint(1, 12)
            status_code   = 200

        log_rows.append({
            "timestamp":        timestamp.strftime("%Y-%m-%d %H:%M:%S"),
            "node_id":          nid,
            "response_time_ms": max(10, response_time),
            "cpu_load":         min(100, max(0, cpu_load)),
            "memory_usage":     min(100, max(0, memory_usage)),
            "request_count":    request_count,
            "status_code":      status_code,
        })

log_df = pd.DataFrame(log_rows)
log_df.to_csv("data/system_log.csv", index=False)
print(f"✅ system_log.csv created — {len(log_rows)} rows")
print(f"⚔️  Attack nodes : {ATTACK_NODES}")
print(f"⚔️  Attack starts: row {ATTACK_START}")
print(f"🕵️  Pre-attack warmup starts: row {ATTACK_START - 50}")