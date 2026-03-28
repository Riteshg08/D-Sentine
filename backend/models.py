# backend/models.py
from pydantic import BaseModel
from typing import List, Optional

# --- Single log result sent over WebSocket ---
class LogResult(BaseModel):
    node_id:   str
    score:     float
    status:    str       # "normal" | "suspicious" | "anomaly"
    z_score:   float
    ema:       float
    timestamp: str

# --- Single cluster from final analysis ---
class ClusterResult(BaseModel):
    cluster_id:  int
    members:     List[str]
    centroid:    List[float]
    R_k:         float
    T_k:         float
    B_k:         float
    attack_type: str

# --- Final verdict sent after full scan ---
class FinalVerdict(BaseModel):
    clusters:       List[ClusterResult]
    threat_level:   float
    attack_summary: str

# --- WebSocket message wrapper ---
class WSMessage(BaseModel):
    type: str           # "scan_start" | "log_update" | "final_verdict" | "error"
    data: Optional[dict] = None
    progress: Optional[int] = None
    total:    Optional[int] = None
    message:  Optional[str] = None

# --- Node info from registry ---
class NodeInfo(BaseModel):
    node_type: str
    region:    str
    x_coord:   float
    y_coord:   float