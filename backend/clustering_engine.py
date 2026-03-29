# # backend/clustering_engine.py
# import numpy as np
# from sklearn.cluster import DBSCAN
# from sklearn.metrics.pairwise import cosine_similarity
# from anomaly_engine import node_stats
# from node_registry import get_node

# # --- Constants ---
# TAU_T   = 60    # temporal decay constant (seconds)
# ALPHA_T = 0.6   # temporal similarity threshold
# BETA_B  = 0.5   # behavioral similarity threshold

# # ----------------------------------------
# # 1. Temporal Similarity between two nodes
# # ----------------------------------------
# def temporal_similarity(ti, tj):
#     if not ti or not tj:
#         return 0.0
#     delta_t = min(abs(a - b) for a in ti for b in tj)
#     return float(np.exp(-delta_t / TAU_T))

# # ----------------------------------------
# # 2. Behavioral Similarity between two nodes
# # ----------------------------------------
# def behavioral_similarity(ni, nj):
#     bi = np.array(node_stats[ni]["behavior_vector"]).reshape(1, -1)
#     bj = np.array(node_stats[nj]["behavior_vector"]).reshape(1, -1)
    
#     # avoid zero vectors
#     if np.linalg.norm(bi) == 0 or np.linalg.norm(bj) == 0:
#         return 0.0
#     return float(cosine_similarity(bi, bj)[0][0])

# # ----------------------------------------
# # 3. Cluster-level scores
# # ----------------------------------------
# def cluster_scores(members, anomaly_timestamps):
#     n = len(members)
#     if n < 2:
#         return 0.0, 0.0

#     T_scores = []
#     B_scores = []

#     for i in range(n):
#         for j in range(i + 1, n):
#             ni, nj = members[i], members[j]
#             T_scores.append(temporal_similarity(
#                 anomaly_timestamps.get(ni, []),
#                 anomaly_timestamps.get(nj, [])
#             ))
#             B_scores.append(behavioral_similarity(ni, nj))

#     T_k = float(np.mean(T_scores)) if T_scores else 0.0
#     B_k = float(np.mean(B_scores)) if B_scores else 0.0
#     return T_k, B_k

# # ----------------------------------------
# # 4. Classify attack type for a cluster
# # ----------------------------------------
# def classify_attack(R_k, T_k, B_k):
#     if R_k < 20 and T_k > ALPHA_T and B_k > BETA_B:
#         return "LOCALIZED_COORDINATED"
#     elif T_k > ALPHA_T and B_k > BETA_B:
#         return "DISTRIBUTED_COORDINATED"
#     else:
#         return "RANDOM_NOISE"

# # ----------------------------------------
# # 5. Main Final Analysis Function
# # ----------------------------------------
# def run_final_analysis(anomalous_node_ids, anomaly_timestamps):
#     if len(anomalous_node_ids) < 2:
#         return {
#             "attack_summary": "INSUFFICIENT_DATA",
#             "clusters": [],
#             "threat_level": 0.0
#         }

#     # Build coordinate array from node registry
#     coords = []
#     valid_nodes = []

#     for nid in anomalous_node_ids:
#         info = get_node(nid)
#         if info:
#             coords.append([
#                 float(info.get("x_coord", 0)),
#                 float(info.get("y_coord", 0))
#             ])
#             valid_nodes.append(nid)

#     if len(valid_nodes) < 2:
#         return {
#             "attack_summary": "INSUFFICIENT_DATA",
#             "clusters": [],
#             "threat_level": 0.0
#         }

#     coords_array = np.array(coords)

#     # DBSCAN clustering
#     db     = DBSCAN(eps=15, min_samples=2).fit(coords_array)
#     labels = db.labels_

#     unique_clusters = set(labels) - {-1}
#     K = len(unique_clusters)

#     cluster_results = []

#     for k in unique_clusters:
#         indices = [i for i, l in enumerate(labels) if l == k]
#         members = [valid_nodes[i] for i in indices]
#         pts     = coords_array[indices]
#         centroid = pts.mean(axis=0)

#         # Cluster compactness R_k
#         R_k = float(np.mean([
#             np.sqrt((p[0]-centroid[0])**2 + (p[1]-centroid[1])**2)
#             for p in pts
#         ]))

#         T_k, B_k = cluster_scores(members, anomaly_timestamps)
#         attack_type = classify_attack(R_k, T_k, B_k)

#         cluster_results.append({
#             "cluster_id":  int(k),
#             "members":     members,
#             "centroid":    centroid.tolist(),
#             "R_k":         round(R_k, 3),
#             "T_k":         round(T_k, 3),
#             "B_k":         round(B_k, 3),
#             "attack_type": attack_type,
#         })

#     # City-wide threat level
#     N         = len(valid_nodes)
#     avg_score = np.mean([node_stats[n]["mean"] for n in valid_nodes]) / 100
#     avg_T     = np.mean([c["T_k"] for c in cluster_results]) if cluster_results else 0.0
#     avg_B     = np.mean([c["B_k"] for c in cluster_results]) if cluster_results else 0.0

#     threat = (
#         0.3 * (N / max(len(anomalous_node_ids), 1)) +
#         0.2 * float(avg_score) +
#         0.25 * float(avg_T) +
#         0.25 * float(avg_B)
#     )

#     # Most common attack type
#     if cluster_results:
#         types = [c["attack_type"] for c in cluster_results]
#         attack_summary = max(set(types), key=types.count)
#     else:
#         attack_summary = "NONE"

#     return {
#         "clusters":       cluster_results,
#         "threat_level":   round(min(float(threat), 1.0), 4),
#         "attack_summary": attack_summary,
#     }


# backend/clustering_engine.py
import numpy as np
from sklearn.cluster import DBSCAN
from sklearn.metrics.pairwise import cosine_similarity
from anomaly_engine import node_stats
from node_registry import get_node, get_all_nodes

# --- Constants ---
TAU_T   = 60    # temporal decay constant (seconds)
ALPHA_T = 0.6   # temporal similarity threshold
BETA_B  = 0.5   # behavioral similarity threshold

# ----------------------------------------
# 1. Temporal Similarity between two nodes
# ----------------------------------------
def temporal_similarity(ti, tj):
    if not ti or not tj:
        return 0.0
    delta_t = min(abs(a - b) for a in ti for b in tj)
    return float(np.exp(-delta_t / TAU_T))

# ----------------------------------------
# 2. Behavioral Similarity between two nodes
# ----------------------------------------
def behavioral_similarity(ni, nj):
    bi = np.array(node_stats[ni]["behavior_vector"]).reshape(1, -1)
    bj = np.array(node_stats[nj]["behavior_vector"]).reshape(1, -1)

    # avoid zero vectors
    if np.linalg.norm(bi) == 0 or np.linalg.norm(bj) == 0:
        return 0.0
    return float(cosine_similarity(bi, bj)[0][0])

# ----------------------------------------
# 3. Cluster-level scores
# ----------------------------------------
def cluster_scores(members, anomaly_timestamps):
    n = len(members)
    if n < 2:
        return 0.0, 0.0

    T_scores = []
    B_scores = []

    for i in range(n):
        for j in range(i + 1, n):
            ni, nj = members[i], members[j]
            T_scores.append(temporal_similarity(
                anomaly_timestamps.get(ni, []),
                anomaly_timestamps.get(nj, [])
            ))
            B_scores.append(behavioral_similarity(ni, nj))

    T_k = float(np.mean(T_scores)) if T_scores else 0.0
    B_k = float(np.mean(B_scores)) if B_scores else 0.0
    return T_k, B_k

# ----------------------------------------
# 4. Classify attack type for a cluster
# ----------------------------------------
def classify_attack(R_k, T_k, B_k):
    if R_k < 20 and T_k > ALPHA_T and B_k > BETA_B:
        return "LOCALIZED_COORDINATED"
    elif T_k > ALPHA_T and B_k > BETA_B:
        return "DISTRIBUTED_COORDINATED"
    else:
        return "RANDOM_NOISE"

# ----------------------------------------
# 5. Main Final Analysis Function
# ----------------------------------------
def run_final_analysis(anomalous_node_ids, anomaly_timestamps):
    if len(anomalous_node_ids) < 2:
        return {
            "attack_summary": "INSUFFICIENT_DATA",
            "clusters": [],
            "threat_level": 0.0
        }

    # Build coordinate array from node registry
    coords = []
    valid_nodes = []

    for nid in anomalous_node_ids:
        info = get_node(nid)
        if info:
            coords.append([
                float(info.get("x_coord", 0)),
                float(info.get("y_coord", 0))
            ])
            valid_nodes.append(nid)

    if len(valid_nodes) < 2:
        return {
            "attack_summary": "INSUFFICIENT_DATA",
            "clusters": [],
            "threat_level": 0.0
        }

    coords_array = np.array(coords)

    # DBSCAN clustering
    db     = DBSCAN(eps=15, min_samples=2).fit(coords_array)
    labels = db.labels_

    unique_clusters = set(labels) - {-1}

    cluster_results = []

    for k in unique_clusters:
        indices = [i for i, l in enumerate(labels) if l == k]
        members = [valid_nodes[i] for i in indices]
        pts     = coords_array[indices]
        centroid = pts.mean(axis=0)

        # Cluster compactness R_k
        R_k = float(np.mean([
            np.sqrt((p[0]-centroid[0])**2 + (p[1]-centroid[1])**2)
            for p in pts
        ]))

        T_k, B_k = cluster_scores(members, anomaly_timestamps)
        attack_type = classify_attack(R_k, T_k, B_k)

        cluster_results.append({
            "cluster_id":  int(k),
            "members":     members,
            "centroid":    centroid.tolist(),
            "R_k":         round(R_k, 3),
            "T_k":         round(T_k, 3),
            "B_k":         round(B_k, 3),
            "attack_type": attack_type,
        })

    # ── City-wide threat level (fixed) ───────────────────────────────────────
    #
    # BUG 1 was: N / len(anomalous_node_ids) — both are the same list → always ~1.0
    # FIX: divide by TOTAL city nodes so we get the true infection ratio (e.g. 70/500 = 0.14)
    #
    # BUG 2 was: avg_score = node_stats[n]["mean"] / 100
    # "mean" here is the Welford running-mean of response_time_ms (~136ms).
    # Dividing 136 by 100 = 1.36 which is already > 1.0, blowing past the clamp.
    # FIX: normalise response time against the known max in the dataset (250ms).
    # ─────────────────────────────────────────────────────────────────────────

    total_city_nodes = max(len(get_all_nodes()), 1)
    N                = len(valid_nodes)

    # Fraction of ALL city nodes that are anomalous (0–1)
    infection_ratio  = N / total_city_nodes          # e.g. 70/500 = 0.14

    # Normalised avg response time of anomalous nodes (0–1)
    # response_time range in this dataset: 101–250 ms → use 250 as ceiling
    RT_MAX   = 250.0
    rt_means = [node_stats[n]["mean"] for n in valid_nodes]
    norm_rt  = min(float(np.mean(rt_means)) / RT_MAX, 1.0) if rt_means else 0.0

    avg_T = float(np.mean([c["T_k"] for c in cluster_results])) if cluster_results else 0.0
    avg_B = float(np.mean([c["B_k"] for c in cluster_results])) if cluster_results else 0.0

    threat = (
        0.40 * infection_ratio +   # how widespread the infection is
        0.15 * norm_rt           + # how stressed those nodes are
        0.25 * avg_T             + # temporal coordination (0–1)
        0.20 * avg_B               # behavioral coordination (0–1)
    )

    # Most common attack type
    if cluster_results:
        types = [c["attack_type"] for c in cluster_results]
        attack_summary = max(set(types), key=types.count)
    else:
        attack_summary = "NONE"

    return {
        "clusters":       cluster_results,
        "threat_level":   round(min(float(threat), 1.0), 4),
        "attack_summary": attack_summary,
    }