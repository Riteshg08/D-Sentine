# backend/main.py
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import asyncio
import json
import os
import time

from anomaly_engine import process_log_row, reset_stats
from clustering_engine import run_final_analysis
from node_registry import load_registry, get_all_nodes

# --- App Setup ---
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Paths ---
BASE_DIR  = os.path.dirname(os.path.abspath(__file__))
DATA_DIR  = os.path.join(BASE_DIR, "data")
LOG_PATH  = os.path.join(DATA_DIR, "system_log.csv")
REG_PATH  = os.path.join(DATA_DIR, "node_registry.csv")

# --- Load registry on startup ---
@app.on_event("startup")
def startup_event():
    if os.path.exists(REG_PATH):
        load_registry(REG_PATH)
        print("✅ Node registry loaded")
    else:
        print("⚠️ node_registry.csv not found in data/")

# ----------------------------------------
# REST Endpoints
# ----------------------------------------

@app.get("/")
def root():
    return {"status": "D-Sentine backend running"}

@app.get("/nodes")
def get_nodes():
    return get_all_nodes()

# ----------------------------------------
# WebSocket — Live Log Streaming
# ----------------------------------------

@app.websocket("/ws/stream")
async def stream_logs(websocket: WebSocket):
    await websocket.accept()
    print("🔌 WebSocket connected")

    # Check if CSV exists
    if not os.path.exists(LOG_PATH):
        await websocket.send_text(json.dumps({
            "type": "error",
            "message": "system_log.csv not found in data/ folder"
        }))
        await websocket.close()
        return

    # Reset stats for fresh scan
    reset_stats()

    anomalous_nodes    = []
    anomaly_timestamps = {}

    try:
        df = pd.read_csv(LOG_PATH)

        # Send total row count so frontend can show progress
        await websocket.send_text(json.dumps({
            "type":  "scan_start",
            "total": len(df)
        }))

        for idx, row in df.iterrows():
            result = process_log_row(row)

            # Track anomalous nodes for final analysis
            if result["status"] != "normal":
                nid = result["node_id"]
                if nid not in anomalous_nodes:
                    anomalous_nodes.append(nid)
                anomaly_timestamps.setdefault(nid, [])
                anomaly_timestamps[nid].append(time.time())

            # Send row result to frontend
            await websocket.send_text(json.dumps({
                "type": "log_update",
                "data": result,
                "progress": int((idx + 1) / len(df) * 100)
            }))

            await asyncio.sleep(0.01)  # ~100 rows/sec

        # All rows done — run final analysis
        verdict = run_final_analysis(anomalous_nodes, anomaly_timestamps)

        await websocket.send_text(json.dumps({
            "type": "final_verdict",
            "data": verdict
        }))

        print("✅ Scan complete")

    except WebSocketDisconnect:
        print("🔌 WebSocket disconnected")

    except Exception as e:
        print(f"❌ Error: {e}")
        await websocket.send_text(json.dumps({
            "type":    "error",
            "message": str(e)
        }))

    finally:
        try:
            await websocket.close()
        except:
            pass