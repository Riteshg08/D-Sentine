# D-SENTINE
### Cyber Infrastructure Defense Dashboard

> A real-time network anomaly detection and threat visualization system for Nexus City's infrastructure. Built to identify the "Shadow Controller" — a hidden infiltrator masking attacks behind deceptive telemetry data.

---

## What It Does

D-SENTINE streams live telemetry from 500 city nodes, detects anomalous behavior using statistical analysis and machine learning, and presents a full forensic dashboard including a live city map, threat heatmap, asset registry, and cluster-based verdict.

The core challenge: JSON status fields always report `OPERATIONAL`, while the real threat is hidden in HTTP response codes, response time spikes, and rotating schema keys. D-SENTINE cuts through the deception.

---

## Project Structure

```
project/
├── frontend/
│   └── src/
│       ├── App.jsx              # Full dashboard UI
│       ├── main.jsx             # React entry point
│       └── hooks/
│           └── useWebSocket.jsx # WebSocket hook
│
├── backend/
│   ├── main.py                  # FastAPI server + WebSocket stream
│   ├── anomaly_engine.py        # Per-node statistical anomaly detection
│   ├── clustering_engine.py     # DBSCAN clustering + threat verdict
│   ├── node_registry.py         # Node registry loader
│   └── data/
│       ├── node_registry.csv    # 500 city nodes with coordinates
│       ├── system_logs.csv      # 10,000 telemetry log entries
│       └── schema_config.csv    # Rotating schema version config
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Canvas API |
| Backend | FastAPI, Python |
| Realtime | WebSockets |
| ML / Stats | scikit-learn (DBSCAN), NumPy, Welford algorithm |
| Data | pandas |

---

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+
- pip

### 1. Backend Setup

```bash
cd backend
pip install fastapi uvicorn pandas numpy scikit-learn
uvicorn main:app --reload --port 8000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Open the Dashboard

Navigate to `http://localhost:5173` in your browser.

---

## How to Use

1. **LOAD NODES** — Click in the sidebar to load all 500 city nodes onto the map
2. **START SCAN** — Begins streaming 10,000 log rows from the backend over WebSocket
3. Watch the **Map**, **Heatmap**, and **Console** update live as the scan progresses
4. After scanning, **VERDICT** tab reveals the cluster analysis and threat assessment

---

## Dashboard Panels

### The Map
Forensic city map showing all 500 nodes colored by real HTTP status — ignoring the fake `OPERATIONAL` JSON labels. Supports zoom, pan, and drag. A radar sweep animates during scanning.

- Green = Normal
- Yellow = Suspicious
- Red = Anomaly

### Live Threat Heatmap
Real-time heatmap with **nodes on the Y axis** and **time on the X axis** (1 column = 1 second per node). Scrolls rightward automatically during scanning with a live NOW cursor. Only anomalous and suspicious events are shown — normal traffic is hidden to keep focus on threats.

### Asset Registry
Full table of all 500 nodes with Base64-decoded serial numbers extracted from user-agent strings. Shows COMPROMISED / CLEAN status per node. Status is hidden until a scan runs — revealing it progressively as the investigation unfolds.

### Console
Live log overlay showing every processed event in a scrollable table: timestamp, node, status, anomaly score, Z-score, and EMA value.

### Verdict
Post-scan threat assessment including:
- Attack vector classification
- Threat level percentage (based on infection spread, temporal coordination, and behavioral similarity)
- DBSCAN cluster breakdown with compactness, temporal, and behavioral scores per cluster

---

## How Anomaly Detection Works

Each log row is processed by `anomaly_engine.py` using a multi-factor weighted score:

| Factor | Weight | Description |
|---|---|---|
| Z-score (response time) | 35% | How far the response time deviates from the node's running mean |
| Z-score (CPU load) | 25% | Load deviation using Welford online variance |
| Spike score | 25% | Sudden jump relative to previous reading |
| EMA deviation | 15% | Deviation from exponential moving average |

**Thresholds:**
- Score > 3.0 → `anomaly`
- Score > 2.0 → `suspicious`
- Otherwise → `normal`

---

## How Clustering Works

After scanning, `clustering_engine.py` runs DBSCAN on the geographic coordinates of all anomalous nodes to find coordinated attack clusters.

Each cluster is scored on three dimensions:

| Score | Meaning |
|---|---|
| R_k (Compactness) | How geographically tight the cluster is |
| T_k (Temporal) | How synchronized the attack timing was across nodes |
| B_k (Behavioral) | How similar the node behavior vectors are (cosine similarity) |

**Cluster types:**
- `LOCALIZED_COORDINATED` — tight geographic cluster, synchronized timing
- `DISTRIBUTED_COORDINATED` — spread across the city but coordinated
- `RANDOM_NOISE` — no clear coordination pattern

**Threat level formula:**
```
threat = 0.40 × infection_ratio     # fraction of all city nodes affected
       + 0.15 × normalised_response  # stress level of affected nodes
       + 0.25 × avg_temporal_score   # coordination in time
       + 0.20 × avg_behavioral_score # coordination in behavior
```

---

## The Schema Rotation Challenge

`schema_config.csv` defines which data column is the active CPU load field at any given log ID. The schema rotates mid-dataset (e.g. `load_val` for logs 0–4999, `L_V1` for logs 5000+). The backend resolves the correct column per row at scan time, simulating the real-world challenge of parsing data with rotating schema keys.

---

## Data Files

| File | Rows | Description |
|---|---|---|
| `node_registry.csv` | 500 | Node UUIDs, user agents (with Base64 serials), infection flags, coordinates |
| `system_logs.csv` | 10,000 | Telemetry logs: node ID, HTTP code, response time, CPU load, JSON status |
| `schema_config.csv` | 2 | Schema version rotation config (which column is active at which log ID) |

---

## Known Gotchas

- **App.jsx must not be copy-pasted multiple times** — the file grows duplicated if saved incorrectly. Always overwrite, never append.
- **Restart Vite after replacing App.jsx** — hot reload sometimes serves a cached bundle. Stop and restart with `npm run dev`, then hard-refresh (`Ctrl+Shift+R`).
- **Backend must be running before starting a scan** — the WebSocket connects on scan start, not on page load.

---

## Project Codename

**AEGIS** — Cyber Infrastructure Defense  
Internal designation: **D-SENTINE v2.0 · CLASSIFIED**
