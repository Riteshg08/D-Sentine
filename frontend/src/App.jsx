// frontend/src/App.jsx
import { useState } from "react";
import { useWebSocket } from "./hooks/useWebSocket";
import ForensicMap from "./components/ForensicMap";
import HeatMap from "./components/HeatMap";
import InvestigationConsole from "./components/InvestigationConsole";

const WS_URL   = "ws://localhost:8000/ws/stream";
const REST_URL = "http://localhost:8000";

export default function App() {
  const [nodes, setNodes] = useState({});

  const {
    logs,
    verdict,
    connected,
    progress,
    scanning,
    error,
    start,
    stop,
  } = useWebSocket(WS_URL);

  // Load nodes from backend
  const loadNodes = async () => {
    try {
      const res  = await fetch(`${REST_URL}/nodes`);
      const data = await res.json();
      setNodes(data);
    } catch (e) {
      console.error("Failed to load nodes:", e);
    }
  };

  // Attack type color
  const getAttackColor = (type) => {
    if (type === "LOCALIZED_COORDINATED")   return "text-orange-400";
    if (type === "DISTRIBUTED_COORDINATED") return "text-red-400";
    if (type === "RANDOM_NOISE")            return "text-yellow-400";
    return "text-slate-400";
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">

      {/* ── Header ── */}
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-cyan-400 font-mono tracking-wider">
          🛡 D-SENTINE
        </h1>
        <p className="text-slate-400 text-sm font-mono mt-1">
          Real-Time Cyber Threat Detection Dashboard
        </p>
      </div>

      {/* ── Control Bar ── */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button
          onClick={loadNodes}
          className="px-4 py-2 bg-slate-700 hover:bg-slate-600 
                     rounded-lg text-sm font-mono transition-colors"
        >
          📡 Load Nodes
        </button>

        <button
          onClick={start}
          disabled={scanning}
          className="px-4 py-2 bg-cyan-700 hover:bg-cyan-600 
                     disabled:opacity-50 disabled:cursor-not-allowed
                     rounded-lg text-sm font-mono transition-colors"
        >
          ▶ Start Scan
        </button>

        <button
          onClick={stop}
          disabled={!scanning}
          className="px-4 py-2 bg-red-900 hover:bg-red-800 
                     disabled:opacity-50 disabled:cursor-not-allowed
                     rounded-lg text-sm font-mono transition-colors"
        >
          ■ Stop
        </button>

        {/* Connection status */}
        <span className={`text-xs font-mono ${connected ? "text-green-400" : "text-slate-500"}`}>
          {connected ? "● CONNECTED" : "○ DISCONNECTED"}
        </span>

        {/* Node count */}
        {Object.keys(nodes).length > 0 && (
          <span className="text-xs font-mono text-slate-400">
            {Object.keys(nodes).length} nodes loaded
          </span>
        )}
      </div>

      {/* ── Progress Bar ── */}
      {(scanning || progress > 0) && (
        <div className="mb-6">
          <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
            <span>Scanning system_log.csv...</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2">
            <div
              className="bg-cyan-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* ── Stats Bar ── */}
      {logs.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-slate-900 rounded-lg p-3 border border-slate-700">
            <p className="text-slate-400 text-xs font-mono">Total Logs</p>
            <p className="text-white text-2xl font-bold font-mono">{logs.length}</p>
          </div>
          <div className="bg-slate-900 rounded-lg p-3 border border-red-900">
            <p className="text-slate-400 text-xs font-mono">Anomalies</p>
            <p className="text-red-400 text-2xl font-bold font-mono">
              {logs.filter((l) => l.status === "anomaly").length}
            </p>
          </div>
          <div className="bg-slate-900 rounded-lg p-3 border border-yellow-900">
            <p className="text-slate-400 text-xs font-mono">Suspicious</p>
            <p className="text-yellow-400 text-2xl font-bold font-mono">
              {logs.filter((l) => l.status === "suspicious").length}
            </p>
          </div>
        </div>
      )}

      {/* ── Map + Heatmap ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <ForensicMap nodes={nodes} logs={logs} />
        <HeatMap logs={logs} />
      </div>

      {/* ── Investigation Console ── */}
      <div className="mb-6">
        <InvestigationConsole
          logs={logs}
          scanning={scanning}
          error={error}
        />
      </div>

      {/* ── Final Verdict ── */}
      {verdict && (
        <div className="rounded-xl border border-red-700 bg-red-950 p-5">
          <h2 className="text-red-400 font-bold text-xl font-mono mb-4">
            🔴 FINAL VERDICT
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
            <div>
              <p className="text-slate-400 text-xs font-mono">Attack Type</p>
              <p className={`font-bold font-mono ${getAttackColor(verdict.attack_summary)}`}>
                {verdict.attack_summary}
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-xs font-mono">Threat Level</p>
              <p className="text-red-300 font-bold font-mono text-xl">
                {(verdict.threat_level * 100).toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-xs font-mono">Clusters Found</p>
              <p className="text-white font-bold font-mono text-xl">
                {verdict.clusters.length}
              </p>
            </div>
          </div>

          {/* Cluster details */}
          {verdict.clusters.map((c) => (
            <div
              key={c.cluster_id}
              className="bg-red-900 bg-opacity-30 rounded-lg p-3 mb-2 
                         border border-red-800 font-mono text-xs"
            >
              <p className="text-red-300 font-bold mb-1">
                Cluster {c.cluster_id} — {c.attack_type}
              </p>
              <p className="text-slate-300">
                Nodes: {c.members.join(", ")}
              </p>
              <p className="text-slate-400 mt-1">
                Compactness: {c.R_k} | 
                Temporal: {c.T_k} | 
                Behavioral: {c.B_k}
              </p>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
