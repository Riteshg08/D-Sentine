# backend/node_registry.py
import pandas as pd
import os

_registry = None

def load_registry(path=None):
    global _registry
    
    if path is None:
        base_dir = os.path.dirname(os.path.abspath(__file__))
        path = os.path.join(base_dir, "data", "node_registry.csv")
    
    df = pd.read_csv(path)
    _registry = df.set_index("node_id").to_dict(orient="index")
    return _registry

def get_node(node_id):
    if _registry is None:
        return {}
    return _registry.get(node_id, {})

def get_all_nodes():
    if _registry is None:
        return {}
    return _registry