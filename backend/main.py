# # backend/main.py
# from fastapi import FastAPI, WebSocket, WebSocketDisconnect
# from fastapi.middleware.cors import CORSMiddleware
# import pandas as pd
# import asyncio
# import json
# import os
# import time

# from anomaly_engine import process_log_row, reset_stats
# from clustering_engine import run_final_analysis
# from node_registry import load_registry, get_all_nodes

# # --- App Setup ---
# app = FastAPI()

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # --- Paths ---
# BASE_DIR  = os.path.dirname(os.path.abspath(__file__))
# DATA_DIR  = os.path.join(BASE_DIR, "data")
# LOG_PATH  = os.path.join(DATA_DIR, "system_log.csv")
# REG_PATH  = os.path.join(DATA_DIR, "node_registry.csv")

# # --- Load registry on startup ---
# @app.on_event("startup")
# def startup_event():
#     if os.path.exists(REG_PATH):
#         load_registry(REG_PATH)
#         print("✅ Node registry loaded")
#     else:
#         print("⚠️ node_registry.csv not found in data/")

# # ----------------------------------------
# # REST Endpoints
# # ----------------------------------------

# @app.get("/")
# def root():
#     return {"status": "D-Sentine backend running"}

# @app.get("/nodes")
# def get_nodes():
#     return get_all_nodes()

# # ----------------------------------------
# # WebSocket — Live Log Streaming
# # ----------------------------------------

# @app.websocket("/ws/stream")
# async def stream_logs(websocket: WebSocket):
#     await websocket.accept()
#     print("🔌 WebSocket connected")

#     # Check if CSV exists
#     if not os.path.exists(LOG_PATH):
#         await websocket.send_text(json.dumps({
#             "type": "error",
#             "message": "system_log.csv not found in data/ folder"
#         }))
#         await websocket.close()
#         return

#     # Reset stats for fresh scan
#     reset_stats()

#     anomalous_nodes    = []
#     anomaly_timestamps = {}

#     try:
#         df = pd.read_csv(LOG_PATH)

#         # Send total row count so frontend can show progress
#         await websocket.send_text(json.dumps({
#             "type":  "scan_start",
#             "total": len(df)
#         }))

#         for idx, row in df.iterrows():
#             result = process_log_row(row)

#             # Track anomalous nodes for final analysis
#             if result["status"] != "normal":
#                 nid = result["node_id"]
#                 if nid not in anomalous_nodes:
#                     anomalous_nodes.append(nid)
#                 anomaly_timestamps.setdefault(nid, [])
#                 anomaly_timestamps[nid].append(time.time())

#             # Send row result to frontend
#             await websocket.send_text(json.dumps({
#                 "type": "log_update",
#                 "data": result,
#                 "progress": int((idx + 1) / len(df) * 100)
#             }))

#             await asyncio.sleep(0.01)  # ~100 rows/sec

#         # All rows done — run final analysis
#         verdict = run_final_analysis(anomalous_nodes, anomaly_timestamps)

#         await websocket.send_text(json.dumps({
#             "type": "final_verdict",
#             "data": verdict
#         }))

#         print("✅ Scan complete")

#     except WebSocketDisconnect:
#         print("🔌 WebSocket disconnected")

#     except Exception as e:
#         print(f"❌ Error: {e}")
#         await websocket.send_text(json.dumps({
#             "type":    "error",
#             "message": str(e)
#         }))

#     finally:
#         try:
#             await websocket.close()
#         except:
#             pass


# backend/main.py
# from fastapi import FastAPI, WebSocket, WebSocketDisconnect
# from fastapi.middleware.cors import CORSMiddleware
# import pandas as pd
# import asyncio
# import json
# import os
# import time
# from datetime import datetime, timedelta

# from anomaly_engine import process_log_row, reset_stats
# from clustering_engine import run_final_analysis
# from node_registry import load_registry, get_all_nodes

# app = FastAPI()

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# BASE_DIR = os.path.dirname(os.path.abspath(__file__))
# DATA_DIR = os.path.join(BASE_DIR, "data")

# # CHANGED: filename matches your uploaded CSV (was "system_log.csv")
# LOG_PATH = os.path.join(DATA_DIR, "system_logs.csv")
# REG_PATH = os.path.join(DATA_DIR, "node_registry.csv")

# # Load schema_config so we know which load column is active per row
# SCHEMA_PATH = os.path.join(DATA_DIR, "schema_config.csv")

# # ----------------------------------------
# # Schema-aware column selector
# # Reads schema_config.csv and builds a list of
# # (start_log_id, active_column) pairs.
# # ----------------------------------------
# def load_schema_config():
#     if not os.path.exists(SCHEMA_PATH):
#         # Fallback: always use load_val
#         return [(0, "load_val")]
#     df = pd.read_csv(SCHEMA_PATH).sort_values("time_start")
#     return list(zip(df["time_start"], df["active_column"]))

# def get_active_load(row, schema_versions):
#     """Return the correct load value for this row based on schema version."""
#     log_id = int(row["log_id"])
#     active_col = schema_versions[0][1]           # default to first version
#     for start, col in schema_versions:
#         if log_id >= start:
#             active_col = col
#     val = row.get(active_col, None)
#     if pd.isna(val):
#         val = 0.0
#     return float(val)

# # ----------------------------------------
# # Row adapter
# # Translates your CSV columns into the dict
# # shape that anomaly_engine.process_log_row expects:
# #   node_id, response_time_ms, cpu_load, timestamp
# # ----------------------------------------
# BASE_TIME = datetime(2024, 6, 1, 0, 0, 0)

# def adapt_row(row, schema_versions):
#     log_id = int(row["log_id"])
#     return {
#         # node_id: your CSV uses integers; cast to string to match engine
#         "node_id":          str(int(row["node_id"])),

#         # response_time_ms: same column name, no change needed
#         "response_time_ms": float(row["response_time_ms"]),

#         # cpu_load: your CSV splits this across load_val / L_V1 by schema version
#         "cpu_load":         get_active_load(row, schema_versions),

#         # timestamp: your CSV has no timestamp column, so we synthesise one
#         # from log_id (2-second intervals, matching generate_data.py convention)
#         "timestamp":        (BASE_TIME + timedelta(seconds=log_id * 2)).strftime("%Y-%m-%d %H:%M:%S"),
#     }

# @app.on_event("startup")
# def startup_event():
#     if os.path.exists(REG_PATH):
#         load_registry(REG_PATH)
#         print("✅ Node registry loaded")
#     else:
#         print("⚠️ node_registry.csv not found in data/")

# @app.get("/")
# def root():
#     return {"status": "D-Sentine backend running"}

# @app.get("/nodes")
# def get_nodes():
#     return get_all_nodes()

# @app.websocket("/ws/stream")
# async def stream_logs(websocket: WebSocket):
#     await websocket.accept()
#     print("🔌 WebSocket connected")

#     if not os.path.exists(LOG_PATH):
#         await websocket.send_text(json.dumps({
#             "type":    "error",
#             "message": "system_logs.csv not found in data/ folder"
#         }))
#         await websocket.close()
#         return

#     reset_stats()

#     schema_versions    = load_schema_config()
#     anomalous_nodes    = []
#     anomaly_timestamps = {}

#     try:
#         df = pd.read_csv(LOG_PATH)

#         await websocket.send_text(json.dumps({
#             "type":  "scan_start",
#             "total": len(df)
#         }))

#         for idx, raw_row in df.iterrows():
#             # CHANGED: pass through adapter before engine
#             row    = adapt_row(raw_row, schema_versions)
#             result = process_log_row(row)

#             if result["status"] != "normal":
#                 nid = result["node_id"]
#                 if nid not in anomalous_nodes:
#                     anomalous_nodes.append(nid)
#                 anomaly_timestamps.setdefault(nid, [])
#                 anomaly_timestamps[nid].append(time.time())

#             await websocket.send_text(json.dumps({
#                 "type":     "log_update",
#                 "data":     result,
#                 "progress": int((idx + 1) / len(df) * 100)
#             }))

#             await asyncio.sleep(0.01)

#         verdict = run_final_analysis(anomalous_nodes, anomaly_timestamps)

#         await websocket.send_text(json.dumps({
#             "type": "final_verdict",
#             "data": verdict
#         }))

#         print("✅ Scan complete")

#     except WebSocketDisconnect:
#         print("🔌 WebSocket disconnected")

#     except Exception as e:
#         print(f"❌ Error: {e}")
#         await websocket.send_text(json.dumps({
#             "type":    "error",
#             "message": str(e)
#         }))

#     finally:
#         try:
#             await websocket.close()
#         except:
#             pass


# backend/main.py
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import asyncio
import json
import os
import time
from datetime import datetime, timedelta

from anomaly_engine import process_log_row, reset_stats
from clustering_engine import run_final_analysis
from node_registry import load_registry, get_all_nodes

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR    = os.path.dirname(os.path.abspath(__file__))
DATA_DIR    = os.path.join(BASE_DIR, "data")
LOG_PATH    = os.path.join(DATA_DIR, "system_logs.csv")
REG_PATH    = os.path.join(DATA_DIR, "node_registry.csv")
SCHEMA_PATH = os.path.join(DATA_DIR, "schema_config.csv")

# How many rows to batch into one WebSocket message.
# 50 rows/msg × 0.01s = ~2s total for 10k rows instead of 100s.
BATCH_SIZE = 50

def load_schema_config():
    if not os.path.exists(SCHEMA_PATH):
        return [(0, "load_val")]
    df = pd.read_csv(SCHEMA_PATH).sort_values("time_start")
    return list(zip(df["time_start"], df["active_column"]))

def get_active_load(row, schema_versions):
    log_id     = int(row["log_id"])
    active_col = schema_versions[0][1]
    for start, col in schema_versions:
        if log_id >= start:
            active_col = col
    val = row.get(active_col, None)
    if pd.isna(val):
        val = 0.0
    return float(val)

BASE_TIME = datetime(2024, 6, 1, 0, 0, 0)

def adapt_row(row, schema_versions):
    log_id = int(row["log_id"])
    return {
        "node_id":          str(int(row["node_id"])),
        "response_time_ms": float(row["response_time_ms"]),
        "cpu_load":         get_active_load(row, schema_versions),
        "timestamp":        (BASE_TIME + timedelta(seconds=log_id * 2)).strftime("%Y-%m-%d %H:%M:%S"),
    }

@app.on_event("startup")
def startup_event():
    if os.path.exists(REG_PATH):
        load_registry(REG_PATH)
        print("✅ Node registry loaded")
    else:
        print("⚠️  node_registry.csv not found in data/")

@app.get("/")
def root():
    return {"status": "D-Sentine backend running"}

@app.get("/nodes")
def get_nodes():
    return get_all_nodes()

@app.websocket("/ws/stream")
async def stream_logs(websocket: WebSocket):
    await websocket.accept()
    print("🔌 WebSocket connected")

    if not os.path.exists(LOG_PATH):
        await websocket.send_text(json.dumps({
            "type": "error", "message": "system_logs.csv not found in data/"
        }))
        await websocket.close()
        return

    reset_stats()
    schema_versions    = load_schema_config()
    anomalous_nodes    = []
    anomaly_timestamps = {}

    try:
        df    = pd.read_csv(LOG_PATH)
        total = len(df)

        await websocket.send_text(json.dumps({"type": "scan_start", "total": total}))

        batch        = []   # accumulate results before sending
        processed    = 0

        for _, raw_row in df.iterrows():
            row    = adapt_row(raw_row, schema_versions)
            result = process_log_row(row)

            if result["status"] != "normal":
                nid = result["node_id"]
                if nid not in anomalous_nodes:
                    anomalous_nodes.append(nid)
                anomaly_timestamps.setdefault(nid, [])
                anomaly_timestamps[nid].append(time.time())

            batch.append(result)
            processed += 1

            # Send in batches — dramatically reduces round-trips and total time
            if len(batch) >= BATCH_SIZE:
                await websocket.send_text(json.dumps({
                    "type":     "log_batch",
                    "data":     batch,
                    "progress": int(processed / total * 100)
                }))
                batch = []
                await asyncio.sleep(0)   # yield to event loop, no artificial delay

        # Flush remaining rows
        if batch:
            await websocket.send_text(json.dumps({
                "type":     "log_batch",
                "data":     batch,
                "progress": 100
            }))

        # Final analysis
        verdict = run_final_analysis(anomalous_nodes, anomaly_timestamps)
        await websocket.send_text(json.dumps({"type": "final_verdict", "data": verdict}))
        print("✅ Scan complete")

    except WebSocketDisconnect:
        print("🔌 WebSocket disconnected")

    except Exception as e:
        import traceback
        traceback.print_exc()
        try:
            await websocket.send_text(json.dumps({"type": "error", "message": str(e)}))
        except:
            pass

    finally:
        try:
            await websocket.close()
        except:
            pass