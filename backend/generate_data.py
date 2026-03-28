# backend/generate_data.py
import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

# --- Config ---
NUM_NODES    = 20
NUM_ROWS     = 500
ATTACK_START = 300   # rows after which attack begins
ATTACK_NODES = ["N003", "N007", "N012"]  # nodes that get attacked

# --- Generate node_registry.csv ---
node_ids = [f"N{str(i).zfill(3)}" for i in range(1, NUM_NODES + 1)]

registry_rows = []
for i, nid in enumerate(node_ids):
    registry_rows.append({
        "node_id":   nid,
        "node_type": random.choice(["CCTV", "microchip", "sensor", "router"]),
        "region":    f"Zone-{chr(65 + i // 5)}",
        "x_coord":   round(random.uniform(5, 95), 2),
        "y_coord":   round(random.uniform(5, 95), 2),
    })

registry_df = pd.DataFrame(registry_rows)
registry_df.to_csv("data/node_registry.csv", index=False)
print(f"✅ node_registry.csv created — {len(registry_rows)} nodes")

# --- Generate system_log.csv ---
log_rows = []
base_time = datetime(2024, 1, 1, 0, 0, 0)

for i in range(NUM_ROWS):
    timestamp = base_time + timedelta(seconds=i * 2)

    # Each row logs 5 random nodes
    sampled_nodes = random.sample(node_ids, 5)

    for nid in sampled_nodes:
        is_attack = (i >= ATTACK_START and nid in ATTACK_NODES)

        if is_attack:
            # Attacked node — abnormal values
            response_time = round(random.gauss(600, 50), 2)
            cpu_load      = round(random.gauss(90, 5),  2)
            memory_usage  = round(random.uniform(85, 99), 2)
            request_count = random.randint(50, 100)
            status_code   = random.choice([500, 503, 429])
        else:
            # Normal node — normal values
            response_time = round(random.gauss(120, 15), 2)
            cpu_load      = round(random.gauss(40, 10),  2)
            memory_usage  = round(random.uniform(30, 70), 2)
            request_count = random.randint(1, 10)
            status_code   = 200

        log_rows.append({
            "timestamp":       timestamp.strftime("%Y-%m-%d %H:%M:%S"),
            "node_id":         nid,
            "response_time_ms": response_time,
            "cpu_load":        cpu_load,
            "memory_usage":    memory_usage,
            "request_count":   request_count,
            "status_code":     status_code,
        })

log_df = pd.DataFrame(log_rows)
log_df.to_csv("data/system_log.csv", index=False)
print(f"✅ system_log.csv created — {len(log_rows)} rows")
print(f"⚔️  Attack nodes: {ATTACK_NODES}")
print(f"⚔️  Attack starts at row: {ATTACK_START}")