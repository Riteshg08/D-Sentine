# backend/node_registry.py
# import pandas as pd
# import os

# _registry = None

# def load_registry(path=None):
#     global _registry
    
#     if path is None:
#         base_dir = os.path.dirname(os.path.abspath(__file__))
#         path = os.path.join(base_dir, "data", "node_registry.csv")
    
#     df = pd.read_csv(path)
#     _registry = df.set_index("node_id").to_dict(orient="index")
#     return _registry

# def get_node(node_id):
#     if _registry is None:
#         return {}
#     return _registry.get(node_id, {})

# def get_all_nodes():
#     if _registry is None:
#         return {}
#     return _registry


# backend/node_registry.py
# import pandas as pd
# import numpy as np
# import os
# import random

# _registry = None

# # ----------------------------------------
# # Synthetic spatial data for clustering
# # Your node_registry.csv has no x_coord / y_coord / region / node_type.
# # clustering_engine needs them for DBSCAN.
# # We generate deterministic values from node_uuid so they're
# # stable across restarts (same seed → same coords every time).
# # ----------------------------------------
# NODE_TYPES = ["CCTV", "microchip", "sensor", "router", "gateway", "firewall", "server"]
# REGIONS    = ["Zone-Alpha", "Zone-Beta", "Zone-Gamma", "Zone-Delta", "Zone-Epsilon"]

# ZONE_BOUNDS = [
#     (5,  5,  45, 45),
#     (55, 5,  95, 45),
#     (5,  55, 45, 95),
#     (55, 55, 95, 95),
#     (30, 30, 70, 70),
# ]

# def _synthetic_coords(node_uuid: int):
#     """Deterministic spatial coords derived from node UUID."""
#     rng      = random.Random(node_uuid)          # seeded → reproducible
#     zone_idx = node_uuid % len(REGIONS)
#     x1, y1, x2, y2 = ZONE_BOUNDS[zone_idx]
#     return {
#         "node_type": rng.choice(NODE_TYPES),
#         "region":    REGIONS[zone_idx],
#         "x_coord":   round(rng.uniform(x1, x2), 2),
#         "y_coord":   round(rng.uniform(y1, y2), 2),
#     }

# def load_registry(path=None):
#     global _registry

#     if path is None:
#         base_dir = os.path.dirname(os.path.abspath(__file__))
#         path     = os.path.join(base_dir, "data", "node_registry.csv")

#     df = pd.read_csv(path)

#     # CHANGED: your CSV uses 'node_uuid' not 'node_id' as the index column
#     # We normalise it so the rest of the codebase can use string node IDs
#     # (matching the cast done in main.py adapt_row)
#     df["node_id"] = df["node_uuid"].astype(str)

#     # CHANGED: your CSV has no spatial/type columns — generate them
#     extras = df["node_uuid"].apply(_synthetic_coords).apply(pd.Series)
#     df     = pd.concat([df, extras], axis=1)

#     _registry = df.set_index("node_id").to_dict(orient="index")
#     return _registry

# def get_node(node_id):
#     if _registry is None:
#         return {}
#     # Accept both int and string lookups
#     return _registry.get(str(node_id), {})

# def get_all_nodes():
#     if _registry is None:
#         return {}
#     return _registry


# backend/node_registry.py
import pandas as pd
import numpy as np
import os
import random
 
_registry = None
 
NODE_TYPES  = ["CCTV", "microchip", "sensor", "router", "gateway", "firewall", "server"]
REGIONS     = ["Zone-Alpha", "Zone-Beta", "Zone-Gamma", "Zone-Delta", "Zone-Epsilon"]
ZONE_BOUNDS = [
    (5,  5,  45, 45),
    (55, 5,  95, 45),
    (5,  55, 45, 95),
    (55, 55, 95, 95),
    (30, 30, 70, 70),
]
 
def _synthetic_coords(seed_val):
    """Deterministic x/y coords + type/region from a numeric seed."""
    rng      = random.Random(int(seed_val))
    zone_idx = int(seed_val) % len(REGIONS)
    x1, y1, x2, y2 = ZONE_BOUNDS[zone_idx]
    return {
        "node_type": rng.choice(NODE_TYPES),
        "region":    REGIONS[zone_idx],
        "x_coord":   round(rng.uniform(x1, x2), 2),
        "y_coord":   round(rng.uniform(y1, y2), 2),
    }
 
def load_registry(path=None):
    global _registry
 
    if path is None:
        base_dir = os.path.dirname(os.path.abspath(__file__))
        path     = os.path.join(base_dir, "data", "node_registry.csv")
 
    df   = pd.read_csv(path)
    cols = list(df.columns)
 
    # ── Step 1: normalise the ID column ──────────────────────────────────
    # Uploaded CSV  → 'node_uuid'
    # generate_data → 'node_id'
    if "node_uuid" in cols:
        id_col = "node_uuid"
    elif "node_id" in cols:
        id_col = "node_id"
    else:
        raise ValueError(
            f"node_registry.csv has no 'node_uuid' or 'node_id' column. "
            f"Columns found: {cols}"
        )
 
    df["node_id"] = df[id_col].astype(str)
 
    # ── Step 2: add spatial columns if missing ────────────────────────────
    # generate_data already provides x_coord/y_coord/region/node_type.
    # The uploaded CSV does not — synthesise them from the numeric ID.
    needs_coords = not all(c in cols for c in ["x_coord", "y_coord", "region", "node_type"])
    if needs_coords:
        extras = df[id_col].apply(_synthetic_coords).apply(pd.Series)
        df     = pd.concat([df, extras], axis=1)
 
    # ── Step 3: fix numpy types that break JSON serialisation ─────────────
    # numpy.bool_ from pandas crashes FastAPI's JSON encoder.
    if "is_infected" in df.columns:
        df["is_infected"] = df["is_infected"].astype(bool).apply(bool)
 
    # numpy int64 also needs normalising
    for col in df.select_dtypes(include=[np.integer]).columns:
        df[col] = df[col].astype(int)
 
    _registry = df.set_index("node_id").to_dict(orient="index")
    return _registry
 
def get_node(node_id):
    if _registry is None:
        return {}
    return _registry.get(str(node_id), {})
 
def get_all_nodes():
    if _registry is None:
        return {}
    return _registry