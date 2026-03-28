# backend/anomaly_engine.py
# backend/anomaly_engine.py
import numpy as np
from collections import defaultdict, deque

# --- Per-node state storage ---
node_stats = defaultdict(lambda: {
    "n": 0,
    "mean": 0.0,
    "M2": 0.0,
    "ema_response": None,
    "ema_load": None,
    "prev_response": None,
    "spike_history": deque(maxlen=50),
    "behavior_vector": [0.0, 0.0, 0.0],
})

ALPHA = 0.3
W = [0.35, 0.25, 0.25, 0.15]

def update_welford(stats, x):
    stats["n"] += 1
    delta = x - stats["mean"]
    stats["mean"] += delta / stats["n"]
    delta2 = x - stats["mean"]
    stats["M2"] += delta * delta2

def get_variance(stats):
    if stats["n"] < 2:
        return 1e-6
    return stats["M2"] / (stats["n"] - 1)

def z_score(x, mean, variance):
    std = max(np.sqrt(variance), 1e-6)
    return abs((x - mean) / std)

def update_ema(prev_ema, x):
    if prev_ema is None:
        return float(x)
    return ALPHA * x + (1 - ALPHA) * prev_ema

def spike_score(x_curr, x_prev, std):
    if x_prev is None:
        return 0.0
    return abs(x_curr - x_prev) / max(std, 1e-6)

def process_log_row(row):
    node_id  = row["node_id"]
    response = float(row["response_time_ms"])
    load     = float(row["cpu_load"])

    s = node_stats[node_id]

    update_welford(s, response)
    var = get_variance(s)
    std = max(np.sqrt(var), 1e-6)

    z_resp = z_score(response, s["mean"], var)
    z_ld   = z_score(load, s["mean"], var)

    s["ema_response"] = update_ema(s["ema_response"], response)
    s["ema_load"]     = update_ema(s["ema_load"], load)

    ema_dev = abs(response - s["ema_response"]) / std
    sp      = spike_score(response, s["prev_response"], std)

    s["spike_history"].append(sp)
    s["prev_response"] = response

    score = (W[0]*z_resp + W[1]*z_ld + W[2]*sp + W[3]*ema_dev)

    s["behavior_vector"] = [
        s["mean"],
        var,
        float(np.mean(s["spike_history"]))
    ]

    if score > 3:
        status = "anomaly"
    elif score > 2:
        status = "suspicious"
    else:
        status = "normal"

    return {
        "node_id":   node_id,
        "score":     round(float(score), 4),
        "status":    status,
        "z_score":   round(float(z_resp), 4),
        "ema":       round(float(s["ema_response"]), 4),
        "timestamp": str(row["timestamp"]),
    }

def reset_stats():
    node_stats.clear()