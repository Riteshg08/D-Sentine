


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

# BASE_DIR    = os.path.dirname(os.path.abspath(__file__))
# DATA_DIR    = os.path.join(BASE_DIR, "data")
# LOG_PATH    = os.path.join(DATA_DIR, "system_logs.csv")
# REG_PATH    = os.path.join(DATA_DIR, "node_registry.csv")
# SCHEMA_PATH = os.path.join(DATA_DIR, "schema_config.csv")

# # How many rows to batch into one WebSocket message.
# # 50 rows/msg × 0.01s = ~2s total for 10k rows instead of 100s.
# BATCH_SIZE = 50

# def load_schema_config():
#     if not os.path.exists(SCHEMA_PATH):
#         return [(0, "load_val")]
#     df = pd.read_csv(SCHEMA_PATH).sort_values("time_start")
#     return list(zip(df["time_start"], df["active_column"]))

# def get_active_load(row, schema_versions):
#     log_id     = int(row["log_id"])
#     active_col = schema_versions[0][1]
#     for start, col in schema_versions:
#         if log_id >= start:
#             active_col = col
#     val = row.get(active_col, None)
#     if pd.isna(val):
#         val = 0.0
#     return float(val)

# BASE_TIME = datetime(2024, 6, 1, 0, 0, 0)

# def adapt_row(row, schema_versions):
#     log_id = int(row["log_id"])
#     return {
#         "node_id":          str(int(row["node_id"])),
#         "response_time_ms": float(row["response_time_ms"]),
#         "cpu_load":         get_active_load(row, schema_versions),
#         "timestamp":        (BASE_TIME + timedelta(seconds=log_id * 2)).strftime("%Y-%m-%d %H:%M:%S"),
#     }

# @app.on_event("startup")
# def startup_event():
#     if os.path.exists(REG_PATH):
#         load_registry(REG_PATH)
#         print("✅ Node registry loaded")
#     else:
#         print("⚠️  node_registry.csv not found in data/")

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
#             "type": "error", "message": "system_logs.csv not found in data/"
#         }))
#         await websocket.close()
#         return

#     reset_stats()
#     schema_versions    = load_schema_config()
#     anomalous_nodes    = []
#     anomaly_timestamps = {}

#     try:
#         df    = pd.read_csv(LOG_PATH)
#         total = len(df)

#         await websocket.send_text(json.dumps({"type": "scan_start", "total": total}))

#         batch        = []   # accumulate results before sending
#         processed    = 0

#         for _, raw_row in df.iterrows():
#             row    = adapt_row(raw_row, schema_versions)
#             result = process_log_row(row)

#             if result["status"] != "normal":
#                 nid = result["node_id"]
#                 if nid not in anomalous_nodes:
#                     anomalous_nodes.append(nid)
#                 anomaly_timestamps.setdefault(nid, [])
#                 anomaly_timestamps[nid].append(time.time())

#             batch.append(result)
#             processed += 1

#             # Send in batches — dramatically reduces round-trips and total time
#             if len(batch) >= BATCH_SIZE:
#                 await websocket.send_text(json.dumps({
#                     "type":     "log_batch",
#                     "data":     batch,
#                     "progress": int(processed / total * 100)
#                 }))
#                 batch = []
#                 await asyncio.sleep(0)   # yield to event loop, no artificial delay

#         # Flush remaining rows
#         if batch:
#             await websocket.send_text(json.dumps({
#                 "type":     "log_batch",
#                 "data":     batch,
#                 "progress": 100
#             }))

#         # Final analysis
#         verdict = run_final_analysis(anomalous_nodes, anomaly_timestamps)
#         await websocket.send_text(json.dumps({"type": "final_verdict", "data": verdict}))
#         print("✅ Scan complete")

#     except WebSocketDisconnect:
#         print("🔌 WebSocket disconnected")

#     except Exception as e:
#         import traceback
#         traceback.print_exc()
#         try:
#             await websocket.send_text(json.dumps({"type": "error", "message": str(e)}))
#         except:
#             pass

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
from concurrent.futures import ThreadPoolExecutor

from anomaly_engine import process_log_row, reset_stats
from clustering_engine import run_final_analysis
from node_registry import load_registry, get_all_nodes

app = FastAPI()
executor = ThreadPoolExecutor(max_workers=2)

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

# ── Tuning knobs ────────────────────────────────────────────────
BATCH_SIZE      = 100   # rows per WebSocket message
BATCH_DELAY     = 0.08  # seconds between batches  →  ~8s total for 10k rows
MAX_TS_PER_NODE = 10    # cap timestamps kept per node for temporal analysis
#   (124,750 pairs × 10×10 = 12M ops instead of 50M — fast enough)
# ────────────────────────────────────────────────────────────────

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
    anomaly_timestamps = {}  # node_id -> list of timestamps (capped)

    try:
        df    = pd.read_csv(LOG_PATH)
        total = len(df)

        await websocket.send_text(json.dumps({"type": "scan_start", "total": total}))

        batch     = []
        processed = 0

        for _, raw_row in df.iterrows():
            row    = adapt_row(raw_row, schema_versions)
            result = process_log_row(row)

            if result["status"] != "normal":
                nid = result["node_id"]
                if nid not in anomalous_nodes:
                    anomalous_nodes.append(nid)

                # FIX: cap timestamps per node so temporal_similarity
                # stays O(MAX_TS^2) per pair instead of blowing up
                ts_list = anomaly_timestamps.setdefault(nid, [])
                if len(ts_list) < MAX_TS_PER_NODE:
                    ts_list.append(time.time())

            batch.append(result)
            processed += 1

            if len(batch) >= BATCH_SIZE:
                await websocket.send_text(json.dumps({
                    "type":     "log_batch",
                    "data":     batch,
                    "progress": int(processed / total * 100)
                }))
                batch = []
                # Intentional delay — makes scan feel live, not instant
                await asyncio.sleep(BATCH_DELAY)

        # flush tail
        if batch:
            await websocket.send_text(json.dumps({
                "type":     "log_batch",
                "data":     batch,
                "progress": 100
            }))

        # FIX: run_final_analysis in a thread so it doesn't block the
        # event loop while computing DBSCAN + temporal/behavioral scores
        await websocket.send_text(json.dumps({
            "type": "analysis_start",
            "message": "Running final cluster analysis..."
        }))

        loop    = asyncio.get_event_loop()
        verdict = await loop.run_in_executor(
            executor,
            run_final_analysis,
            anomalous_nodes,
            anomaly_timestamps
        )

        await websocket.send_text(json.dumps({
            "type": "final_verdict",
            "data": verdict
        }))
        print(f"✅ Scan complete — {len(anomalous_nodes)} anomalous nodes, "
              f"{len(verdict.get('clusters', []))} clusters, "
              f"threat={verdict.get('threat_level', 0)}")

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