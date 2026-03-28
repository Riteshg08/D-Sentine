// // frontend/src/App.jsx
// import { useState } from "react";
// import { useWebSocket } from "./hooks/useWebSocket";
// import ForensicMap from "./components/ForensicMap";
// import HeatMap from "./components/HeatMap";
// import InvestigationConsole from "./components/InvestigationConsole";

// const WS_URL   = "ws://localhost:8000/ws/stream";
// const REST_URL = "http://localhost:8000";

// export default function App() {
//   const [nodes, setNodes]           = useState({});
//   const [showConsole, setShowConsole] = useState(false);

//   const {
//     logs, verdict, connected,
//     progress, scanning, error, start, stop,
//   } = useWebSocket(WS_URL);

//   const loadNodes = async () => {
//     try {
//       const res  = await fetch(`${REST_URL}/nodes`);
//       const data = await res.json();
//       setNodes(data);
//     } catch (e) {
//       console.error("Failed to load nodes:", e);
//     }
//   };

//   const getAttackColor = (type) => {
//     if (type === "LOCALIZED_COORDINATED")   return "text-orange-400";
//     if (type === "DISTRIBUTED_COORDINATED") return "text-red-400";
//     if (type === "RANDOM_NOISE")            return "text-yellow-400";
//     return "text-slate-400";
//   };

//   const anomalyCount    = logs.filter((l) => l.status === "anomaly").length;
//   const suspiciousCount = logs.filter((l) => l.status === "suspicious").length;
//   const normalCount     = logs.filter((l) => l.status === "normal").length;

//   return (
//     <div className="min-h-screen bg-[#0a0f1e] text-white flex flex-col">

//       {/* ── TOP NAV BAR ── */}
//       <div className="flex items-center justify-between px-6 py-3
//                       bg-[#0d1526] border-b border-[#1e3a5f] shadow-lg">
//         <div className="flex items-center gap-3">
//           <div className="w-8 h-8 rounded-full bg-cyan-500 flex items-center
//                           justify-center text-black font-bold text-sm shadow-cyan-500/50 shadow-lg">
//           </div>
//           <div>
//             <h1 className="text-lg font-bold text-cyan-400 tracking-widest font-mono">
//               D-SENTINE
//             </h1>
//             <p className="text-[10px] text-slate-500 font-mono">
//               CYBER THREAT DETECTION SYSTEM
//             </p>
//           </div>
//         </div>

//         {/* Status indicators */}
//         <div className="flex items-center gap-4">
//           <div className="flex items-center gap-2 bg-[#111c33] 
//                           px-3 py-1.5 rounded-full border border-slate-700">
//             <div className={`w-2 h-2 rounded-full ${connected ? "bg-green-400 animate-pulse" : "bg-slate-600"}`}/>
//             <span className="text-xs font-mono text-slate-400">
//               {connected ? "LIVE" : "OFFLINE"}
//             </span>
//           </div>

//           {Object.keys(nodes).length > 0 && (
//             <div className="flex items-center gap-2 bg-[#111c33]
//                             px-3 py-1.5 rounded-full border border-slate-700">
//               <span className="text-xs font-mono text-cyan-400">
//                 {Object.keys(nodes).length} NODES
//               </span>
//             </div>
//           )}

//           {/* Investigation Console Toggle */}
//           <button
//             onClick={() => setShowConsole(!showConsole)}
//             className={`flex items-center gap-2 px-3 py-1.5 rounded-full 
//                         border transition-all duration-300 text-xs font-mono
//                         ${showConsole
//                           ? "bg-cyan-900 border-cyan-500 text-cyan-300"
//                           : "bg-[#111c33] border-slate-700 text-slate-400 hover:border-cyan-700"}`}
//           >
//             🕵️ CONSOLE
//             <span className={`text-[10px] ${showConsole ? "text-cyan-400" : "text-slate-600"}`}>
//               {showConsole ? "▲" : "▼"}
//             </span>
//           </button>
//         </div>
//       </div>

//       {/* ── CONTROL BAR ── */}
//       <div className="flex items-center gap-3 px-6 py-3
//                       bg-[#0d1526] border-b border-[#1a2f4e]">

//         <button onClick={loadNodes}
//           className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm
//                      font-mono bg-[#112244] hover:bg-[#1a3366] border border-[#1e4080]
//                      hover:border-cyan-600 transition-all duration-200 text-slate-300
//                      hover:text-cyan-300 shadow-md">
//           📡 Load Nodes
//         </button>

//         <button onClick={start} disabled={scanning}
//           className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm
//                      font-mono bg-cyan-700 hover:bg-cyan-600 disabled:opacity-40
//                      disabled:cursor-not-allowed border border-cyan-500
//                      hover:border-cyan-300 transition-all duration-200
//                      text-white shadow-cyan-900/50 shadow-lg">
//           {scanning ? "⏳ SCANNING..." : "▶ START SCAN"}
//         </button>

//         <button onClick={stop} disabled={!scanning}
//           className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm
//                      font-mono bg-red-900 hover:bg-red-800 disabled:opacity-30
//                      disabled:cursor-not-allowed border border-red-700
//                      hover:border-red-400 transition-all duration-200
//                      text-white shadow-md">
//           ■ STOP
//         </button>

//         {/* Progress bar inline */}
//         {(scanning || progress > 0) && (
//           <div className="flex-1 flex items-center gap-3 ml-2">
//             <div className="flex-1 bg-slate-800 rounded-full h-2 overflow-hidden">
//               <div
//                 className="h-2 rounded-full transition-all duration-300
//                            bg-gradient-to-r from-cyan-600 to-cyan-400"
//                 style={{ width: `${progress}%` }}
//               />
//             </div>
//             <span className="text-xs font-mono text-cyan-400 w-10">
//               {progress}%
//             </span>
//           </div>
//         )}
//       </div>

//       {/* ── SCANNING OVERLAY ── */}
//       {scanning && (
//         <div className="mx-6 mt-4 rounded-xl border border-cyan-800
//                         bg-[#050d1f] p-4 flex items-center gap-4
//                         shadow-cyan-900/30 shadow-lg">
//           <div className="text-4xl animate-spin">🛰️</div>
//           <div className="flex-1">
//             <p className="text-cyan-400 font-mono text-sm font-bold animate-pulse">
//               SCANNING CITY INFRASTRUCTURE...
//             </p>
//             <p className="text-slate-500 font-mono text-xs mt-1">
//               Analysing node behavior patterns • Detecting anomalies • 
//               Running Z-Score + EMA algorithms
//             </p>
//           </div>
//           <div className="flex gap-1">
//             {[...Array(5)].map((_, i) => (
//               <div key={i}
//                 className="w-1.5 rounded-full bg-cyan-500 animate-pulse"
//                 style={{
//                   height: `${10 + Math.random() * 20}px`,
//                   animationDelay: `${i * 0.15}s`
//                 }}
//               />
//             ))}
//           </div>
//         </div>
//       )}

//       {/* ── STATS BAR ── */}
//       {logs.length > 0 && (
//         <div className="grid grid-cols-4 gap-3 px-6 mt-4">
//           {[
//             { label: "TOTAL LOGS",  value: logs.length,     color: "text-white",      border: "border-slate-700" },
//             { label: "NORMAL",      value: normalCount,     color: "text-green-400",  border: "border-green-900" },
//             { label: "SUSPICIOUS",  value: suspiciousCount, color: "text-yellow-400", border: "border-yellow-900" },
//             { label: "ANOMALIES",   value: anomalyCount,    color: "text-red-400",    border: "border-red-900" },
//           ].map(({ label, value, color, border }) => (
//             <div key={label}
//               className={`bg-[#0d1526] rounded-xl p-3 border ${border} 
//                           flex flex-col gap-1`}>
//               <p className="text-slate-500 text-[10px] font-mono tracking-widest">
//                 {label}
//               </p>
//               <p className={`${color} text-2xl font-bold font-mono`}>
//                 {value}
//               </p>
//             </div>
//           ))}
//         </div>
//       )}

//       {/* ── MAIN GRID ── */}
//       <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-4 p-6">
//         <ForensicMap nodes={nodes} logs={logs} scanning={scanning} />
//         <HeatMap logs={logs} />
//       </div>

//       {/* ── INVESTIGATION CONSOLE (collapsible) ── */}
//       {showConsole && (
//         <div className="px-6 pb-4">
//           <InvestigationConsole
//             logs={logs}
//             scanning={scanning}
//             error={error}
//           />
//         </div>
//       )}

//       {/* ── FINAL VERDICT ── */}
//       {verdict && (
//         <div className="mx-6 mb-6 rounded-xl border border-red-700
//                         bg-gradient-to-br from-red-950 to-[#1a0808] p-5
//                         shadow-red-900/40 shadow-xl">
//           <div className="flex items-center gap-3 mb-4">
//             <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"/>
//             <h2 className="text-red-400 font-bold text-xl font-mono tracking-wider">
//               FINAL VERDICT
//             </h2>
//           </div>

//           <div className="grid grid-cols-3 gap-4 mb-4">
//             <div className="bg-black/30 rounded-lg p-3 border border-red-900">
//               <p className="text-slate-500 text-xs font-mono mb-1">ATTACK TYPE</p>
//               <p className={`font-bold font-mono text-sm ${getAttackColor(verdict.attack_summary)}`}>
//                 {verdict.attack_summary}
//               </p>
//             </div>
//             <div className="bg-black/30 rounded-lg p-3 border border-red-900">
//               <p className="text-slate-500 text-xs font-mono mb-1">THREAT LEVEL</p>
//               <p className="text-red-300 font-bold font-mono text-2xl">
//                 {(verdict.threat_level * 100).toFixed(1)}%
//               </p>
//             </div>
//             <div className="bg-black/30 rounded-lg p-3 border border-red-900">
//               <p className="text-slate-500 text-xs font-mono mb-1">CLUSTERS</p>
//               <p className="text-white font-bold font-mono text-2xl">
//                 {verdict.clusters.length}
//               </p>
//             </div>
//           </div>

//           <div className="grid grid-cols-2 gap-2">
//             {verdict.clusters.map((c) => (
//               <div key={c.cluster_id}
//                 className="bg-black/40 rounded-lg p-3 border border-red-900/50 font-mono text-xs">
//                 <p className="text-red-300 font-bold mb-1">
//                   CLUSTER {c.cluster_id} — {c.attack_type}
//                 </p>
//                 <p className="text-slate-300">
//                   Nodes: {c.members.join(", ")}
//                 </p>
//                 <p className="text-slate-500 mt-1">
//                   Compact:{c.R_k} | Temporal:{c.T_k} | Behavior:{c.B_k}
//                 </p>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//     </div>
//   );
// }

// import { useState, useEffect, useRef, useCallback } from "react";
// import { useWebSocket } from "./hooks/useWebSocket";
 
// const WS_URL   = "ws://localhost:8000/ws/stream";
// const REST_URL = "http://localhost:8000";
 
// /* ─── safe rounded rect polyfill ─── */
// function rr(ctx, x, y, w, h, r) {
//   ctx.beginPath();
//   ctx.moveTo(x + r, y);
//   ctx.lineTo(x + w - r, y);
//   ctx.quadraticCurveTo(x + w, y, x + w, y + r);
//   ctx.lineTo(x + w, y + h - r);
//   ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
//   ctx.lineTo(x + r, y + h);
//   ctx.quadraticCurveTo(x, y + h, x, y + h - r);
//   ctx.lineTo(x, y + r);
//   ctx.quadraticCurveTo(x, y, x + r, y);
//   ctx.closePath();
// }
 
// /* ─── Clock ─── */
// function Clock() {
//   const [t, setT] = useState(new Date());
//   useEffect(() => { const id = setInterval(() => setT(new Date()), 1000); return () => clearInterval(id); }, []);
//   const p = (n) => String(n).padStart(2, "0");
//   const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
//   return (
//     <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: "#4aff88", letterSpacing: 1 }}>
//       {months[t.getMonth()]}/{String(t.getDate()).padStart(2,"0")}/{t.getFullYear()} {p(t.getHours())}:{p(t.getMinutes())}:{p(t.getSeconds())} UTC
//     </span>
//   );
// }
 
// /* ─── Ticker ─── */
// function Ticker({ logs, scanning, verdict }) {
//   const msgs = [];
//   if (scanning) msgs.push("● LIVE SCAN IN PROGRESS — ANALYZING NODE BEHAVIOR PATTERNS");
//   const anomalies = logs.filter(l => l.status === "anomaly");
//   const suspicious = logs.filter(l => l.status === "suspicious");
//   if (anomalies.length > 0) msgs.push(`⚠ ${anomalies.length} ANOMALIES DETECTED — NODES: ${[...new Set(anomalies.map(l=>l.node_id))].slice(0,5).join(", ")}`);
//   if (suspicious.length > 0) msgs.push(`▲ ${suspicious.length} SUSPICIOUS EVENTS FLAGGED`);
//   if (verdict) msgs.push(`THREAT ASSESSMENT: ${verdict.attack_summary.replace(/_/g," ")} — THREAT LEVEL ${(verdict.threat_level*100).toFixed(1)}%`);
//   if (msgs.length === 0) msgs.push("D-SENTINE CYBER THREAT DETECTION SYSTEM — READY", "CLICK LOAD NODES THEN START SCAN TO BEGIN ANALYSIS", "ALL SYSTEMS OPERATIONAL");
 
//   const text = msgs.join("  ✦  ");
//   return (
//     <div style={{ background: "#000", borderTop: "1px solid #1a3a1a", height: 32, display: "flex", alignItems: "center", overflow: "hidden", flexShrink: 0, position: "relative" }}>
//       <div style={{ display: "flex", alignItems: "center", gap: 0, width: "100%", overflow: "hidden" }}>
//         <div style={{
//           background: anomalies.length > 0 ? "#ff2244" : "#00ff55",
//           color: "#000", fontFamily: "'Share Tech Mono', monospace",
//           fontSize: 10, fontWeight: 700, padding: "0 10px",
//           height: 32, display: "flex", alignItems: "center",
//           letterSpacing: 2, flexShrink: 0,
//         }}>
//           {anomalies.length > 0 ? "⚠ ALERT" : "● LIVE"}
//         </div>
//         <div style={{ overflow: "hidden", flex: 1 }}>
//           <div style={{
//             fontFamily: "'Share Tech Mono', monospace",
//             fontSize: 11, color: "#4aff88",
//             whiteSpace: "nowrap", letterSpacing: 1,
//             animation: "ticker 30s linear infinite",
//             paddingLeft: "100%",
//             display: "inline-block",
//           }}>
//             {text}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
 
// /* ─── City Map Canvas ─── */
// function CityMap({ nodes, logs, scanning }) {
//   const bgRef    = useRef(null);
//   const nodeRef  = useRef(null);
//   const sweepRef = useRef(null);
//   const rafRef   = useRef(null);
//   const t0Ref    = useRef(null);
//   const containerRef = useRef(null);
//   const [size, setSize] = useState({ w: 800, h: 520 });
 
//   // Responsive sizing
//   useEffect(() => {
//     const obs = new ResizeObserver(entries => {
//       const { width, height } = entries[0].contentRect;
//       setSize({ w: Math.floor(width), h: Math.floor(height) });
//     });
//     if (containerRef.current) obs.observe(containerRef.current);
//     return () => obs.disconnect();
//   }, []);
 
//   const W = size.w, H = size.h;
 
//   const statusMap = {};
//   logs.forEach(l => { statusMap[l.node_id] = l.status; });
 
//   // Count per node
//   const countMap = {};
//   logs.forEach(l => { countMap[l.node_id] = (countMap[l.node_id] || 0) + 1; });
 
//   const drawCity = useCallback(() => {
//     const canvas = bgRef.current;
//     if (!canvas || W < 10 || H < 10) return;
//     const ctx = canvas.getContext("2d");
 
//     // Very dark green background (like World Monitor)
//     ctx.fillStyle = "#080f08";
//     ctx.fillRect(0, 0, W, H);
 
//     // Subtle grid lines
//     ctx.strokeStyle = "rgba(0,80,20,0.18)";
//     ctx.lineWidth = 1;
//     for (let x = 0; x < W; x += 40) {
//       ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
//     }
//     for (let y = 0; y < H; y += 40) {
//       ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
//     }
 
//     // City district outlines (simulated map areas)
//     const districts = [
//       { x: 0.05, y: 0.08, w: 0.18, h: 0.22, name: "NORTH DISTRICT"   },
//       { x: 0.26, y: 0.05, w: 0.22, h: 0.28, name: "CENTRAL HUB"      },
//       { x: 0.52, y: 0.06, w: 0.20, h: 0.25, name: "EAST GRID"        },
//       { x: 0.75, y: 0.08, w: 0.22, h: 0.20, name: "OUTER EAST"       },
//       { x: 0.04, y: 0.38, w: 0.20, h: 0.28, name: "WEST SECTOR"      },
//       { x: 0.28, y: 0.36, w: 0.24, h: 0.30, name: "DOWNTOWN"         },
//       { x: 0.56, y: 0.35, w: 0.20, h: 0.28, name: "INDUSTRIAL ZONE"  },
//       { x: 0.79, y: 0.34, w: 0.18, h: 0.26, name: "PORT AREA"        },
//       { x: 0.06, y: 0.70, w: 0.18, h: 0.24, name: "SOUTH WEST"       },
//       { x: 0.30, y: 0.70, w: 0.22, h: 0.24, name: "SOUTH CENTRAL"    },
//       { x: 0.56, y: 0.68, w: 0.20, h: 0.26, name: "SOUTH EAST"       },
//       { x: 0.79, y: 0.66, w: 0.18, h: 0.28, name: "COASTAL ZONE"     },
//     ];
 
//     districts.forEach(({ x, y, w, h, name }) => {
//       const px = x * W, py = y * H, pw = w * W, ph = h * H;
//       // district fill
//       ctx.fillStyle = "rgba(0,40,10,0.55)";
//       rr(ctx, px, py, pw, ph, 3);
//       ctx.fill();
//       // district border
//       ctx.strokeStyle = "rgba(0,100,30,0.35)";
//       ctx.lineWidth = 1;
//       rr(ctx, px, py, pw, ph, 3);
//       ctx.stroke();
//       // label
//       ctx.fillStyle = "rgba(0,120,40,0.3)";
//       ctx.font = `bold ${Math.max(7, Math.floor(W / 130))}px 'Share Tech Mono', monospace`;
//       ctx.fillText(name, px + 6, py + 14);
//     });
 
//     // Roads
//     const roads = [
//       [0, 0.33, 1, 0.33], [0, 0.66, 1, 0.66],
//       [0.25, 0, 0.25, 1], [0.52, 0, 0.52, 1], [0.77, 0, 0.77, 1],
//     ];
//     roads.forEach(([x1, y1, x2, y2]) => {
//       ctx.strokeStyle = "rgba(0,60,15,0.4)";
//       ctx.lineWidth = 8;
//       ctx.beginPath(); ctx.moveTo(x1*W, y1*H); ctx.lineTo(x2*W, y2*H); ctx.stroke();
//       ctx.strokeStyle = "rgba(0,80,20,0.25)";
//       ctx.lineWidth = 4;
//       ctx.beginPath(); ctx.moveTo(x1*W, y1*H); ctx.lineTo(x2*W, y2*H); ctx.stroke();
//     });
 
//     // Coordinate lines (like map graticules)
//     ctx.strokeStyle = "rgba(0,100,30,0.12)";
//     ctx.lineWidth = 0.5;
//     ctx.setLineDash([4, 8]);
//     for (let x = 0; x <= W; x += W / 8) {
//       ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
//     }
//     for (let y = 0; y <= H; y += H / 6) {
//       ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
//     }
//     ctx.setLineDash([]);
 
//     // Corner coords (like map reference)
//     ctx.fillStyle = "rgba(0,150,50,0.3)";
//     ctx.font = `9px 'Share Tech Mono', monospace`;
//     ctx.fillText("28°42'N 77°12'E", 8, H - 8);
//     ctx.fillText("28°44'N 77°15'E", W - 115, H - 8);
 
//   }, [W, H]);
 
//   const drawNodes = useCallback(() => {
//     const canvas = nodeRef.current;
//     if (!canvas || W < 10) return;
//     const ctx = canvas.getContext("2d");
//     ctx.clearRect(0, 0, W, H);
 
//     Object.entries(nodes).forEach(([id, info]) => {
//       const px = (parseFloat(info.x_coord) / 100) * W;
//       const py = (parseFloat(info.y_coord) / 100) * H;
//       const status = statusMap[id] || "normal";
//       const count  = countMap[id] || 0;
 
//       // Color matching World Monitor style
//       const color =
//         status === "anomaly"    ? "#ff4400" :
//         status === "suspicious" ? "#ffaa00" :
//         "#00ee55";
 
//       const radius = Math.max(14, Math.min(28, 14 + Math.sqrt(count) * 1.5));
 
//       // Outer glow pulse rings (like World Monitor bubbles)
//       if (status !== "normal") {
//         [radius + 10, radius + 5].forEach((r, i) => {
//           ctx.beginPath();
//           ctx.arc(px, py, r, 0, Math.PI * 2);
//           ctx.fillStyle = color + (i === 0 ? "22" : "44");
//           ctx.fill();
//         });
//       }
 
//       // Main bubble
//       const g = ctx.createRadialGradient(px - radius * 0.3, py - radius * 0.3, radius * 0.1, px, py, radius);
//       g.addColorStop(0, color + "ff");
//       g.addColorStop(0.5, color + "dd");
//       g.addColorStop(1, color + "88");
//       ctx.shadowColor = color;
//       ctx.shadowBlur = status !== "normal" ? 20 : 10;
//       ctx.beginPath();
//       ctx.arc(px, py, radius, 0, Math.PI * 2);
//       ctx.fillStyle = g;
//       ctx.fill();
 
//       // Bubble border
//       ctx.strokeStyle = "rgba(0,0,0,0.4)";
//       ctx.lineWidth = 1.5;
//       ctx.stroke();
//       ctx.shadowBlur = 0;
 
//       // Count number inside bubble (like World Monitor)
//       ctx.fillStyle = "rgba(0,0,0,0.75)";
//       ctx.font = `bold ${Math.max(9, Math.floor(radius * 0.7))}px 'Share Tech Mono', monospace`;
//       ctx.textAlign = "center";
//       ctx.textBaseline = "middle";
//       ctx.fillText(count > 0 ? count : "·", px, py);
//       ctx.textAlign = "left";
//       ctx.textBaseline = "alphabetic";
 
//       // Node ID label below bubble
//       ctx.fillStyle = status === "anomaly" ? "#ff8866" : status === "suspicious" ? "#ffcc66" : "rgba(0,200,80,0.6)";
//       ctx.font = `8px 'Share Tech Mono', monospace`;
//       ctx.textAlign = "center";
//       ctx.fillText(id, px, py + radius + 10);
//       ctx.textAlign = "left";
//     });
//   }, [nodes, logs, W, H]);
 
//   const startSweep = useCallback(() => {
//     t0Ref.current = null;
//     const tick = (ts) => {
//       if (!t0Ref.current) t0Ref.current = ts;
//       const elapsed = (ts - t0Ref.current) % 4000;
//       const x = (elapsed / 4000) * W;
//       const canvas = sweepRef.current;
//       if (!canvas) return;
//       const ctx = canvas.getContext("2d");
//       ctx.clearRect(0, 0, W, H);
//       const g = ctx.createLinearGradient(x - 100, 0, x + 10, 0);
//       g.addColorStop(0, "rgba(0,255,80,0)");
//       g.addColorStop(0.7, "rgba(0,255,80,0.04)");
//       g.addColorStop(1, "rgba(0,255,80,0.18)");
//       ctx.fillStyle = g;
//       ctx.fillRect(x - 100, 0, 112, H);
//       ctx.strokeStyle = "rgba(0,255,80,0.35)";
//       ctx.lineWidth = 1;
//       ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
//       rafRef.current = requestAnimationFrame(tick);
//     };
//     rafRef.current = requestAnimationFrame(tick);
//   }, [W, H]);
 
//   const stopSweep = useCallback(() => {
//     if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
//     const c = sweepRef.current;
//     if (c) c.getContext("2d").clearRect(0, 0, W, H);
//   }, [W, H]);
 
//   useEffect(() => { drawCity(); }, [drawCity, W, H]);
//   useEffect(() => { drawNodes(); }, [drawNodes]);
//   useEffect(() => {
//     if (scanning) startSweep(); else stopSweep();
//     return stopSweep;
//   }, [scanning, W, H]);
 
//   return (
//     <div ref={containerRef} style={{ flex: 1, position: "relative", overflow: "hidden" }}>
//       <canvas ref={bgRef}    width={W} height={H} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
//       <canvas ref={nodeRef}  width={W} height={H} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
//       <canvas ref={sweepRef} width={W} height={H} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />
 
//       {Object.keys(nodes).length === 0 && (
//         <div style={{
//           position: "absolute", inset: 0, display: "flex", flexDirection: "column",
//           alignItems: "center", justifyContent: "center",
//           background: "rgba(4,10,4,0.7)",
//         }}>
//           <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: "rgba(0,180,60,0.4)", letterSpacing: 4, marginBottom: 8 }}>
//             NO NODE DATA
//           </div>
//           <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: "rgba(0,100,30,0.4)", letterSpacing: 3 }}>
//             CLICK LOAD NODES TO INITIALIZE MAP
//           </div>
//         </div>
//       )}
 
//       {/* Scanning indicator overlay */}
//       {scanning && (
//         <div style={{
//           position: "absolute", top: 10, right: 10,
//           display: "flex", alignItems: "center", gap: 6,
//           background: "rgba(0,0,0,0.7)", border: "1px solid #1a4a1a",
//           padding: "5px 12px",
//         }}>
//           <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00ff55", boxShadow: "0 0 8px #00ff55" }} />
//           <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00ff55", letterSpacing: 2 }}>SCANNING</span>
//         </div>
//       )}
//     </div>
//   );
// }
 
// /* ─── Heatmap panel ─── */
// function HeatPanel({ logs }) {
//   const grouped = {};
//   logs.forEach(l => {
//     if (!grouped[l.node_id]) grouped[l.node_id] = [];
//     grouped[l.node_id].push(l.status);
//   });
//   const nodeIds = Object.keys(grouped).sort();
//   const maxCols = Math.max(...nodeIds.map(id => grouped[id].length), 1);
 
//   const CELL = 10;
//   const LW   = 52;
//   const PAD  = 6;
//   const cW   = LW + maxCols * CELL + PAD * 2;
//   const cH   = nodeIds.length * (CELL + 2) + PAD * 2 + 20;
//   const canvasRef = useRef(null);
 
//   useEffect(() => {
//     const canvas = canvasRef.current;
//     if (!canvas || nodeIds.length === 0) return;
//     const ctx = canvas.getContext("2d");
//     ctx.fillStyle = "#040a04";
//     ctx.fillRect(0, 0, cW, cH);
 
//     nodeIds.forEach((nid, ri) => {
//       const y = PAD + ri * (CELL + 2);
//       ctx.fillStyle = "rgba(0,80,20,0.3)";
//       ctx.fillRect(0, y, LW, CELL);
//       ctx.fillStyle = "#2a6a3a";
//       ctx.font = "7px monospace";
//       ctx.fillText(nid, 3, y + CELL - 2);
 
//       grouped[nid].forEach((status, ci) => {
//         const x = LW + PAD + ci * CELL;
//         const c = status === "anomaly" ? "#ff3300" : status === "suspicious" ? "#ffaa00" : "#00cc44";
//         ctx.fillStyle = c + (status === "normal" ? "55" : "cc");
//         ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
//         if (status === "anomaly") {
//           ctx.shadowColor = "#ff3300"; ctx.shadowBlur = 4;
//           ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
//           ctx.shadowBlur = 0;
//         }
//       });
//     });
 
//     // legend
//     const ly = cH - 12;
//     [["#00cc44","Normal"],["#ffaa00","Suspect"],["#ff3300","Anomaly"]].forEach(([c, l], i) => {
//       ctx.fillStyle = c;
//       ctx.fillRect(4 + i * 68, ly - 7, 8, 8);
//       ctx.fillStyle = "#2a6a3a";
//       ctx.font = "7px monospace";
//       ctx.fillText(l, 16 + i * 68, ly);
//     });
//   }, [logs]);
 
//   if (nodeIds.length === 0) return (
//     <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
//       <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: "#1a4a1a", letterSpacing: 2 }}>AWAITING DATA</span>
//     </div>
//   );
 
//   return (
//     <div style={{ overflow: "auto", flex: 1 }}>
//       <canvas ref={canvasRef} width={cW} height={cH} style={{ display: "block" }} />
//     </div>
//   );
// }
 
// /* ══════════════════════════════
//    MAIN APP
// ══════════════════════════════ */
// export default function App() {
//   const [nodes, setNodes]         = useState({});
//   const [showConsole, setConsole] = useState(false);
//   const [activePanel, setPanel]   = useState("map"); // map | heatmap | verdict
 
//   const { logs, verdict, connected, progress, scanning, error, start, stop } =
//     useWebSocket(WS_URL);
 
//   const loadNodes = async () => {
//     try {
//       const res = await fetch(`${REST_URL}/nodes`);
//       setNodes(await res.json());
//     } catch (e) { console.error(e); }
//   };
 
//   const anomalyCount    = logs.filter(l => l.status === "anomaly").length;
//   const suspiciousCount = logs.filter(l => l.status === "suspicious").length;
//   const normalCount     = logs.filter(l => l.status === "normal").length;
 
//   const navItems = [
//     { id: "map",      icon: "◈", label: "THE MAP"    },
//     { id: "heatmap",  icon: "▦", label: "HEATMAP"    },
//     { id: "verdict",  icon: "⚑", label: "VERDICT"    },
//   ];
 
//   const sideItems = [
//     { icon: "◈", label: "NODES",    action: loadNodes },
//     { icon: "▶", label: "SCAN",     action: start,   disabled: scanning },
//     { icon: "■", label: "ABORT",    action: stop,    disabled: !scanning },
//     { icon: "🕵", label: "CONSOLE", action: () => setConsole(!showConsole), active: showConsole },
//   ];
 
//   const styles = `
//     @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap');
//     * { box-sizing: border-box; margin: 0; padding: 0; }
//     body { background: #080f08; overflow: hidden; }
//     ::-webkit-scrollbar { width: 4px; height: 4px; }
//     ::-webkit-scrollbar-track { background: #040a04; }
//     ::-webkit-scrollbar-thumb { background: #1a4a1a; }
//     @keyframes ticker {
//       from { transform: translateX(0); }
//       to   { transform: translateX(-100%); }
//     }
//     @keyframes blink {
//       0%,100% { opacity: 1; } 50% { opacity: 0.3; }
//     }
//     .nav-tab { 
//       padding: 6px 20px; cursor: pointer; border: 1px solid transparent;
//       font-family: 'Share Tech Mono', monospace; font-size: 11px;
//       letter-spacing: 2px; color: #2a6a3a; transition: all 0.2s;
//       background: transparent;
//     }
//     .nav-tab:hover { color: #4aff88; border-color: #1a4a1a; }
//     .nav-tab.active { color: #4aff88; border: 1px solid #2a8a3a; background: rgba(0,100,30,0.15); }
//     .side-btn {
//       display: flex; align-items: center; gap: 10px;
//       padding: 10px 16px; cursor: pointer;
//       font-family: 'Share Tech Mono', monospace; font-size: 11px;
//       letter-spacing: 2px; color: #2a8a3a;
//       border: none; background: transparent;
//       border-left: 2px solid transparent;
//       transition: all 0.15s; width: 100%;
//       text-align: left;
//     }
//     .side-btn:hover { color: #4aff88; border-left-color: #4aff88; background: rgba(0,100,30,0.1); }
//     .side-btn.active { color: #4aff88; border-left-color: #4aff88; }
//     .side-btn:disabled, .side-btn.disabled { opacity: 0.3; cursor: not-allowed; }
//     .right-btn {
//       display: flex; align-items: center; gap: 8px;
//       padding: 8px 14px; cursor: pointer;
//       font-family: 'Share Tech Mono', monospace; font-size: 10px;
//       letter-spacing: 2px; color: #2a8a3a;
//       border: 1px solid #1a4a1a; background: transparent;
//       transition: all 0.15s; width: 100%;
//     }
//     .right-btn:hover { color: #4aff88; border-color: #4aff88; background: rgba(0,100,30,0.1); }
//   `;
 
//   return (
//     <>
//       <style>{styles}</style>
//       <div style={{ height: "100vh", background: "#080f08", color: "#4aff88", display: "flex", flexDirection: "column", fontFamily: "'Share Tech Mono', monospace", overflow: "hidden" }}>
 
//         {/* ── TOP NAV (like World Monitor) ── */}
//         <nav style={{ background: "#040a04", borderBottom: "1px solid #1a3a1a", height: 44, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 0 0 16px", flexShrink: 0 }}>
//           {/* Left: Logo */}
//           <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
//             <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
//               <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4aff88", boxShadow: "0 0 8px #4aff88", animation: "blink 2s infinite" }} />
//               <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 3, color: "#4aff88" }}>D-SENTINE</span>
//               <span style={{ fontSize: 9, color: "#1a6a2a", border: "1px solid #1a4a1a", padding: "1px 5px", letterSpacing: 1 }}>BETA</span>
//             </div>
//             <button style={{ background: "transparent", border: "1px solid #1a4a1a", color: "#2a8a3a", padding: "3px 10px", fontSize: 9, letterSpacing: 2, cursor: "pointer" }}>
//               HOW IT WORKS
//             </button>
//           </div>
 
//           {/* Center: Nav tabs */}
//           <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
//             {navItems.map(({ id, label }) => (
//               <button key={id} className={`nav-tab${activePanel === id ? " active" : ""}`} onClick={() => setPanel(id)}>
//                 {label}
//               </button>
//             ))}
//           </div>
 
//           {/* Right: status + clock */}
//           <div style={{ display: "flex", alignItems: "center", gap: 16, paddingRight: 16 }}>
//             <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
//               <div style={{ width: 6, height: 6, borderRadius: "50%", background: connected ? "#4aff88" : "#444", boxShadow: connected ? "0 0 6px #4aff88" : "none" }} />
//               <span style={{ fontSize: 9, color: connected ? "#4aff88" : "#444", letterSpacing: 2 }}>{connected ? "ONLINE" : "OFFLINE"}</span>
//             </div>
//             <Clock />
//           </div>
//         </nav>
 
//         {/* ── MAIN CONTENT ── */}
//         <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
 
//           {/* LEFT SIDEBAR */}
//           <div style={{ width: 180, background: "rgba(4,10,4,0.95)", borderRight: "1px solid #1a3a1a", display: "flex", flexDirection: "column", flexShrink: 0 }}>
 
//             {/* Stat counters */}
//             <div style={{ padding: "12px 16px", borderBottom: "1px solid #1a3a1a" }}>
//               {logs.length > 0 && [
//                 { label: "TOTAL",      value: logs.length,     color: "#4aff88" },
//                 { label: "NORMAL",     value: normalCount,     color: "#00cc44" },
//                 { label: "SUSPICIOUS", value: suspiciousCount, color: "#ffaa00" },
//                 { label: "ANOMALIES",  value: anomalyCount,    color: "#ff3300" },
//               ].map(({ label, value, color }) => (
//                 <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
//                   <span style={{ fontSize: 9, color: "#2a6a3a", letterSpacing: 2 }}>{label}</span>
//                   <span style={{ fontSize: 16, fontWeight: 700, color }}>{value}</span>
//                 </div>
//               ))}
//               {logs.length === 0 && <span style={{ fontSize: 9, color: "#1a4a1a", letterSpacing: 2 }}>NO DATA</span>}
//             </div>
 
//             {/* Action buttons */}
//             <div style={{ padding: "8px 0", borderBottom: "1px solid #1a3a1a" }}>
//               {sideItems.map(({ icon, label, action, disabled, active }) => (
//                 <button
//                   key={label}
//                   className={`side-btn${active ? " active" : ""}${disabled ? " disabled" : ""}`}
//                   onClick={disabled ? undefined : action}
//                   disabled={disabled}
//                 >
//                   <span style={{ fontSize: 12 }}>{icon}</span>
//                   <span>{label}</span>
//                   {label === "SCAN" && scanning && (
//                     <span style={{ marginLeft: "auto", fontSize: 8, color: "#4aff88", animation: "blink 1s infinite" }}>●</span>
//                   )}
//                   {label === "CONSOLE" && showConsole && (
//                     <span style={{ marginLeft: "auto", fontSize: 8, color: "#4aff88" }}>▲</span>
//                   )}
//                 </button>
//               ))}
//             </div>
 
//             {/* Progress */}
//             {(scanning || progress > 0) && (
//               <div style={{ padding: "10px 16px", borderBottom: "1px solid #1a3a1a" }}>
//                 <div style={{ fontSize: 9, color: "#2a6a3a", letterSpacing: 2, marginBottom: 5 }}>
//                   SCAN PROGRESS
//                 </div>
//                 <div style={{ background: "#0a180a", height: 4, borderRadius: 2, overflow: "hidden", border: "1px solid #1a4a1a" }}>
//                   <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg, #1a8a3a, #4aff88)", transition: "width 0.3s" }} />
//                 </div>
//                 <div style={{ fontSize: 10, color: "#4aff88", marginTop: 4 }}>{progress}%</div>
//               </div>
//             )}
 
//             {/* Error */}
//             {error && (
//               <div style={{ padding: "8px 16px", fontSize: 9, color: "#ff4444", letterSpacing: 1 }}>
//                 ✕ {error}
//               </div>
//             )}
 
//             {/* Node count */}
//             {Object.keys(nodes).length > 0 && (
//               <div style={{ padding: "8px 16px", fontSize: 9, color: "#2a6a3a", letterSpacing: 2 }}>
//                 {Object.keys(nodes).length} NODES LOADED
//               </div>
//             )}
 
//             <div style={{ flex: 1 }} />
 
//             <div style={{ padding: "10px 16px", borderTop: "1px solid #1a3a1a", fontSize: 8, color: "#1a4a1a", letterSpacing: 2 }}>
//               D-SENTINE v2.0<br />CLASSIFIED
//             </div>
//           </div>
 
//           {/* CENTER: Map / Heatmap / Verdict */}
//           <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative" }}>
 
//             {activePanel === "map" && (
//               <CityMap nodes={nodes} logs={logs} scanning={scanning} />
//             )}
 
//             {activePanel === "heatmap" && (
//               <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#040a04", overflow: "hidden" }}>
//                 <div style={{ padding: "10px 16px", borderBottom: "1px solid #1a3a1a", fontSize: 10, color: "#4aff88", letterSpacing: 3 }}>
//                   ▦ TIME-BASED THREAT HEATMAP
//                 </div>
//                 <HeatPanel logs={logs} />
//               </div>
//             )}
 
//             {activePanel === "verdict" && verdict && (
//               <div style={{ flex: 1, overflow: "auto", background: "#040a04", padding: 24 }}>
//                 <div style={{ fontSize: 9, color: "#ff3300", letterSpacing: 3, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
//                   <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#ff3300", boxShadow: "0 0 8px #ff3300", animation: "blink 1s infinite" }} />
//                   THREAT ASSESSMENT COMPLETE
//                 </div>
//                 <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
//                   {[
//                     { label: "ATTACK VECTOR", value: verdict.attack_summary.replace(/_/g," "), color: "#ffaa00" },
//                     { label: "THREAT LEVEL",  value: `${(verdict.threat_level*100).toFixed(1)}%`, color: "#ff3300" },
//                     { label: "CLUSTERS",      value: verdict.clusters.length, color: "#4aff88" },
//                   ].map(({ label, value, color }) => (
//                     <div key={label} style={{ background: "#060e06", border: "1px solid #1a4a1a", padding: "14px 16px" }}>
//                       <div style={{ fontSize: 8, color: "#2a6a3a", letterSpacing: 3, marginBottom: 6 }}>{label}</div>
//                       <div style={{ fontSize: 22, fontWeight: 700, color }}>{value}</div>
//                     </div>
//                   ))}
//                 </div>
//                 {verdict.clusters.map(c => (
//                   <div key={c.cluster_id} style={{ background: "#060e06", border: "1px solid #1a4a1a", padding: "10px 14px", marginBottom: 8 }}>
//                     <div style={{ color: "#ff6644", fontSize: 10, marginBottom: 4, letterSpacing: 2 }}>
//                       CLUSTER-{c.cluster_id} · {c.attack_type.replace(/_/g," ")}
//                     </div>
//                     <div style={{ color: "#2a8a3a", fontSize: 10 }}>{c.members.join(" · ")}</div>
//                     <div style={{ color: "#1a4a1a", fontSize: 9, marginTop: 3 }}>R:{c.R_k} T:{c.T_k} B:{c.B_k}</div>
//                   </div>
//                 ))}
//               </div>
//             )}
 
//             {activePanel === "verdict" && !verdict && (
//               <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "#040a04" }}>
//                 <span style={{ fontSize: 10, color: "#1a4a1a", letterSpacing: 3 }}>RUN A SCAN TO SEE VERDICT</span>
//               </div>
//             )}
//           </div>
 
//           {/* RIGHT SIDEBAR */}
//           <div style={{ width: 140, background: "rgba(4,10,4,0.95)", borderLeft: "1px solid #1a3a1a", display: "flex", flexDirection: "column", flexShrink: 0 }}>
//             <div style={{ padding: "10px 0", borderBottom: "1px solid #1a3a1a" }}>
//               {[
//                 { icon: "▽", label: "FILTER"   },
//                 { icon: "+", label: "ZOOM IN"  },
//                 { icon: "−", label: "ZOOM OUT" },
//                 { icon: "⊡", label: "RESET"    },
//               ].map(({ icon, label }) => (
//                 <button key={label} className="right-btn">
//                   <span style={{ fontSize: 12 }}>{icon}</span>
//                   <span style={{ fontSize: 9, letterSpacing: 2 }}>{label}</span>
//                 </button>
//               ))}
//             </div>
 
//             {/* Legend */}
//             <div style={{ padding: "12px 14px" }}>
//               <div style={{ fontSize: 8, color: "#1a6a2a", letterSpacing: 3, marginBottom: 8 }}>LEGEND</div>
//               {[
//                 { c: "#00ee55", label: "Normal"     },
//                 { c: "#ffaa00", label: "Suspicious" },
//                 { c: "#ff4400", label: "Anomaly"    },
//               ].map(({ c, label }) => (
//                 <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
//                   <div style={{ width: 10, height: 10, borderRadius: "50%", background: c, boxShadow: `0 0 6px ${c}`, flexShrink: 0 }} />
//                   <span style={{ fontSize: 8, color: "#2a6a3a", letterSpacing: 1 }}>{label}</span>
//                 </div>
//               ))}
//             </div>
 
//             <div style={{ flex: 1 }} />
 
//             {/* Coordinates */}
//             <div style={{ padding: "10px 14px", borderTop: "1px solid #1a3a1a", fontSize: 8, color: "#1a6a2a", lineHeight: 1.8, letterSpacing: 1 }}>
//               28° 42.00 N<br />
//               77° 12.00 E<br />
//               (28.7000, 77.2000)
//             </div>
//           </div>
//         </div>
 
//         {/* ── INVESTIGATION CONSOLE ── */}
//         {showConsole && (
//           <div style={{ height: 180, background: "#020602", borderTop: "1px solid #1a3a1a", display: "flex", flexDirection: "column", flexShrink: 0 }}>
//             <div style={{ padding: "6px 16px", borderBottom: "1px solid #1a3a1a", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//               <span style={{ fontSize: 9, color: "#4aff88", letterSpacing: 3 }}>◈ INVESTIGATION CONSOLE</span>
//               <span style={{ fontSize: 9, color: "#2a6a3a" }}>{logs.length} EVENTS</span>
//             </div>
//             <div style={{ flex: 1, overflow: "auto", padding: "6px 16px", fontFamily: "'Share Tech Mono', monospace", fontSize: 10, lineHeight: 1.7 }}>
//               {logs.length === 0 && <span style={{ color: "#1a4a1a" }}>_ awaiting scan...</span>}
//               {logs.slice(-60).map((log, i) => (
//                 <div key={i} style={{ color: log.status === "anomaly" ? "#ff6655" : log.status === "suspicious" ? "#ffcc55" : "#2a8a3a" }}>
//                   <span style={{ color: "#1a4a1a" }}>[{log.timestamp}] </span>
//                   <span style={{ color: "#2a7a4a" }}>{log.node_id} </span>
//                   {log.status === "anomaly" ? "✕ ANOMALY" : log.status === "suspicious" ? "⚠ SUSPICIOUS" : "✓ NORMAL"}
//                   <span style={{ color: "#1a4a1a" }}> score:{log.score?.toFixed(3)}</span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}
 
//         {/* ── BOTTOM TICKER ── */}
//         <Ticker logs={logs} scanning={scanning} verdict={verdict} />
//       </div>
//     </>
//   );
// }


// frontend/src/App.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { useWebSocket } from "./hooks/useWebSocket";

const WS_URL   = "ws://localhost:8000/ws/stream";
const REST_URL = "http://localhost:8000";

/* ─── rounded rect polyfill ─── */
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/* ─── Clock ─── */
function Clock() {
  const [t, setT] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const p = (n) => String(n).padStart(2, "0");
  const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  return (
    <span style={{ fontFamily: "monospace", fontSize: 11, color: "#4aff88", letterSpacing: 1 }}>
      {months[t.getMonth()]}/{String(t.getDate()).padStart(2,"0")}/{t.getFullYear()} {p(t.getHours())}:{p(t.getMinutes())}:{p(t.getSeconds())} UTC
    </span>
  );
}

/* ─── Ticker ─── */
function Ticker({ logs, scanning, verdict }) {
  const anomalies  = logs.filter(l => l.status === "anomaly");
  const suspicious = logs.filter(l => l.status === "suspicious");
  const msgs = [];
  if (scanning) msgs.push("● LIVE SCAN IN PROGRESS — ANALYZING NODE BEHAVIOR PATTERNS");
  if (anomalies.length  > 0) msgs.push(`⚠ ${anomalies.length} ANOMALIES DETECTED — NODES: ${[...new Set(anomalies.map(l=>l.node_id))].slice(0,5).join(", ")}`);
  if (suspicious.length > 0) msgs.push(`▲ ${suspicious.length} SUSPICIOUS EVENTS FLAGGED`);
  if (verdict) msgs.push(`THREAT ASSESSMENT: ${verdict.attack_summary.replace(/_/g," ")} — THREAT LEVEL ${(verdict.threat_level*100).toFixed(1)}%`);
  if (msgs.length === 0) msgs.push("D-SENTINE CYBER THREAT DETECTION SYSTEM — READY", "CLICK LOAD NODES THEN START SCAN TO BEGIN ANALYSIS");
  const text = msgs.join("  ✦  ");
  return (
    <div style={{ background:"#000", borderTop:"1px solid #1a3a1a", height:32, display:"flex", alignItems:"center", overflow:"hidden", flexShrink:0 }}>
      <div style={{ background: anomalies.length > 0 ? "#ff2244" : "#00ff55", color:"#000", fontFamily:"monospace", fontSize:10, fontWeight:700, padding:"0 10px", height:32, display:"flex", alignItems:"center", letterSpacing:2, flexShrink:0 }}>
        {anomalies.length > 0 ? "⚠ ALERT" : "● LIVE"}
      </div>
      <div style={{ overflow:"hidden", flex:1 }}>
        <div style={{ fontFamily:"monospace", fontSize:11, color:"#4aff88", whiteSpace:"nowrap", letterSpacing:1, animation:"ticker 30s linear infinite", paddingLeft:"100%", display:"inline-block" }}>
          {text}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   CITY MAP — zoom + pan + cluster labels
════════════════════════════════════════ */
function CityMap({ nodes, logs, scanning }) {
  const containerRef = useRef(null);
  const bgRef        = useRef(null);
  const nodeRef      = useRef(null);
  const sweepRef     = useRef(null);
  const rafRef       = useRef(null);
  const [size, setSize]   = useState({ w: 800, h: 520 });

  // ── zoom / pan state ──
  const [zoom, setZoom]   = useState(1);
  const [pan,  setPan]    = useState({ x: 0, y: 0 });
  const dragging = useRef(false);
  const lastPos  = useRef({ x: 0, y: 0 });
  const zoomRef  = useRef(1);
  const panRef   = useRef({ x: 0, y: 0 });

  // keep refs in sync
  useEffect(() => { zoomRef.current = zoom; }, [zoom]);
  useEffect(() => { panRef.current  = pan;  }, [pan]);

  // responsive resize
  useEffect(() => {
    const obs = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      setSize({ w: Math.floor(width), h: Math.floor(height) });
    });
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  const { w: W, h: H } = size;

  // build lookup maps
  const statusMap = {};
  const countMap  = {};
  logs.forEach(l => {
    statusMap[l.node_id] = l.status;
    countMap[l.node_id]  = (countMap[l.node_id] || 0) + 1;
  });

  // ── draw static city background ──
  const drawCity = useCallback(() => {
    const canvas = bgRef.current;
    if (!canvas || W < 10) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    const z = zoomRef.current, px = panRef.current.x, py = panRef.current.y;
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(z, z);

    ctx.fillStyle = "#080f08";
    ctx.fillRect(-px/z - 200, -py/z - 200, W/z + 400, H/z + 400);

    // grid
    ctx.strokeStyle = "rgba(0,80,20,0.18)";
    ctx.lineWidth = 1/z;
    for (let x = 0; x < W/z; x += 40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H/z); ctx.stroke(); }
    for (let y = 0; y < H/z; y += 40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W/z,y); ctx.stroke(); }

    // districts
    const districts = [
      { x:0.05,y:0.08,w:0.18,h:0.22,name:"NORTH DISTRICT" },
      { x:0.26,y:0.05,w:0.22,h:0.28,name:"CENTRAL HUB"    },
      { x:0.52,y:0.06,w:0.20,h:0.25,name:"EAST GRID"      },
      { x:0.75,y:0.08,w:0.22,h:0.20,name:"OUTER EAST"     },
      { x:0.04,y:0.38,w:0.20,h:0.28,name:"WEST SECTOR"    },
      { x:0.28,y:0.36,w:0.24,h:0.30,name:"DOWNTOWN"       },
      { x:0.56,y:0.35,w:0.20,h:0.28,name:"INDUSTRIAL ZONE"},
      { x:0.79,y:0.34,w:0.18,h:0.26,name:"PORT AREA"      },
      { x:0.06,y:0.70,w:0.18,h:0.24,name:"SOUTH WEST"     },
      { x:0.30,y:0.70,w:0.22,h:0.24,name:"SOUTH CENTRAL"  },
      { x:0.56,y:0.68,w:0.20,h:0.26,name:"SOUTH EAST"     },
      { x:0.79,y:0.66,w:0.18,h:0.28,name:"COASTAL ZONE"   },
    ];
    districts.forEach(({ x, y, w, h, name }) => {
      const pw = w*W/z, ph = h*H/z, px2 = x*W/z, py2 = y*H/z;
      ctx.fillStyle = "rgba(0,40,10,0.55)";
      rr(ctx, px2, py2, pw, ph, 3); ctx.fill();
      ctx.strokeStyle = "rgba(0,100,30,0.35)";
      ctx.lineWidth = 1/z;
      rr(ctx, px2, py2, pw, ph, 3); ctx.stroke();
      ctx.fillStyle = "rgba(0,120,40,0.3)";
      ctx.font = `bold ${Math.max(7, Math.floor(10/z))}px monospace`;
      ctx.fillText(name, px2 + 6, py2 + 14);
    });

    // roads
    const roads = [
      [0,0.33,1,0.33],[0,0.66,1,0.66],
      [0.25,0,0.25,1],[0.52,0,0.52,1],[0.77,0,0.77,1],
    ];
    roads.forEach(([x1,y1,x2,y2]) => {
      ctx.strokeStyle = "rgba(0,60,15,0.4)"; ctx.lineWidth = 8/z;
      ctx.beginPath(); ctx.moveTo(x1*W/z,y1*H/z); ctx.lineTo(x2*W/z,y2*H/z); ctx.stroke();
      ctx.strokeStyle = "rgba(0,80,20,0.25)"; ctx.lineWidth = 4/z;
      ctx.beginPath(); ctx.moveTo(x1*W/z,y1*H/z); ctx.lineTo(x2*W/z,y2*H/z); ctx.stroke();
    });

    // coords label
    ctx.fillStyle = "rgba(0,150,50,0.3)";
    ctx.font = `9px monospace`;
    ctx.fillText("28°42'N 77°12'E", 8, H/z - 8);
    ctx.fillText("28°44'N 77°15'E", W/z - 115, H/z - 8);

    ctx.restore();
  }, [W, H]);

  // ── draw nodes ──
  const drawNodes = useCallback(() => {
    const canvas = nodeRef.current;
    if (!canvas || W < 10) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    const z = zoomRef.current, px = panRef.current.x, py = panRef.current.y;
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(z, z);

    // base node radius shrinks when zoomed out so 500 nodes don't blob
    const baseR = Math.max(3, Math.min(10, 6 / z));

    Object.entries(nodes).forEach(([id, info]) => {
      const nx = (parseFloat(info.x_coord) / 100) * (W / z);
      const ny = (parseFloat(info.y_coord) / 100) * (H / z);
      const status = statusMap[id] || "normal";
      const count  = countMap[id]  || 0;
      const color  = status === "anomaly" ? "#ff4400" : status === "suspicious" ? "#ffaa00" : "#00ee55";
      const r      = baseR + Math.min(Math.sqrt(count) * 0.5, baseR);

      // pulse rings for anomaly/suspicious
      if (status !== "normal") {
        [r + 6/z, r + 3/z].forEach((pr, i) => {
          ctx.beginPath();
          ctx.arc(nx, ny, pr, 0, Math.PI * 2);
          ctx.fillStyle = color + (i === 0 ? "22" : "44");
          ctx.fill();
        });
      }

      // node bubble
      ctx.shadowColor = color;
      ctx.shadowBlur  = status !== "normal" ? 12 : 5;
      ctx.beginPath();
      ctx.arc(nx, ny, r, 0, Math.PI * 2);
      ctx.fillStyle = color + (status === "normal" ? "99" : "ee");
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.4)";
      ctx.lineWidth = 1/z;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // only show ID label when zoomed in enough
      if (z > 1.5) {
        ctx.fillStyle = status === "anomaly" ? "#ff8866" : status === "suspicious" ? "#ffcc66" : "rgba(0,200,80,0.7)";
        ctx.font = `${Math.max(6, 8/z)}px monospace`;
        ctx.textAlign = "center";
        ctx.fillText(id, nx, ny + r + 9/z);
        ctx.textAlign = "left";
      }
    });

    ctx.restore();
  }, [nodes, logs, W, H]);

  // ── sweep animation ──
  const startSweep = useCallback(() => {
    const t0 = { v: null };
    const tick = (ts) => {
      if (!t0.v) t0.v = ts;
      const elapsed = (ts - t0.v) % 4000;
      const rawX    = (elapsed / 4000) * W;
      const canvas  = sweepRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, W, H);
      const z = zoomRef.current, px = panRef.current.x;
      const sx = rawX; // sweep moves across screen
      const g = ctx.createLinearGradient(sx - 100, 0, sx + 10, 0);
      g.addColorStop(0, "rgba(0,255,80,0)");
      g.addColorStop(0.7, "rgba(0,255,80,0.04)");
      g.addColorStop(1, "rgba(0,255,80,0.18)");
      ctx.fillStyle = g;
      ctx.fillRect(sx - 100, 0, 112, H);
      ctx.strokeStyle = "rgba(0,255,80,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, H); ctx.stroke();
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [W, H]);

  const stopSweep = useCallback(() => {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    const c = sweepRef.current;
    if (c) c.getContext("2d").clearRect(0, 0, W, H);
  }, [W, H]);

  useEffect(() => { drawCity(); }, [drawCity, zoom, pan]);
  useEffect(() => { drawNodes(); }, [drawNodes, zoom, pan]);
  useEffect(() => {
    if (scanning) startSweep(); else stopSweep();
    return stopSweep;
  }, [scanning]);

  // ── zoom handlers ──
  const applyZoom = useCallback((factor, cx, cy) => {
    setZoom(z => {
      const next = Math.min(Math.max(z * factor, 0.5), 8);
      // zoom toward cursor point cx,cy
      setPan(p => ({
        x: cx - (cx - p.x) * (next / z),
        y: cy - (cy - p.y) * (next / z),
      }));
      return next;
    });
  }, []);

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const rect  = containerRef.current.getBoundingClientRect();
    const cx    = e.clientX - rect.left;
    const cy    = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    applyZoom(factor, cx, cy);
  }, [applyZoom]);

  const handleMouseDown = useCallback((e) => {
    dragging.current = true;
    lastPos.current  = { x: e.clientX, y: e.clientY };
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };
    setPan(p => ({ x: p.x + dx, y: p.y + dy }));
  }, []);

  const handleMouseUp = useCallback(() => { dragging.current = false; }, []);

  // touch pan/pinch
  const lastTouch = useRef(null);
  const handleTouchStart = useCallback((e) => {
    if (e.touches.length === 1) lastTouch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, dist: null };
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      lastTouch.current = { dist: Math.hypot(dx, dy) };
    }
  }, []);

  const handleTouchMove = useCallback((e) => {
    e.preventDefault();
    if (e.touches.length === 1 && lastTouch.current) {
      const dx = e.touches[0].clientX - lastTouch.current.x;
      const dy = e.touches[0].clientY - lastTouch.current.y;
      lastTouch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      setPan(p => ({ x: p.x + dx, y: p.y + dy }));
    }
    if (e.touches.length === 2 && lastTouch.current?.dist) {
      const dx   = e.touches[0].clientX - e.touches[1].clientX;
      const dy   = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const cx   = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const cy   = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const rect = containerRef.current.getBoundingClientRect();
      applyZoom(dist / lastTouch.current.dist, cx - rect.left, cy - rect.top);
      lastTouch.current = { dist };
    }
  }, [applyZoom]);

  const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* map toolbar */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderBottom: "1px solid #1a3a1a", background: "#040a04", flexShrink: 0 }}>
        <span style={{ fontSize: 9, color: "#2a6a3a", letterSpacing: 2, marginRight: 6 }}>MAP CONTROLS</span>
        {[
          { label: "+ ZOOM IN",  action: () => applyZoom(1.3, W/2, H/2) },
          { label: "− ZOOM OUT", action: () => applyZoom(1/1.3, W/2, H/2) },
          { label: "⊡ RESET",    action: resetView },
        ].map(({ label, action }) => (
          <button key={label} onClick={action} style={{ background:"transparent", border:"1px solid #1a4a1a", color:"#2a8a3a", padding:"3px 10px", fontSize:9, letterSpacing:2, cursor:"pointer", fontFamily:"monospace" }}
            onMouseOver={e => e.target.style.color="#4aff88"}
            onMouseOut={e  => e.target.style.color="#2a8a3a"}
          >{label}</button>
        ))}
        <span style={{ marginLeft: "auto", fontSize: 9, color: "#1a6a2a", letterSpacing: 1 }}>
          ZOOM {zoom.toFixed(2)}×  ·  {Object.keys(nodes).length} NODES  ·  SCROLL TO ZOOM  ·  DRAG TO PAN
        </span>
      </div>

      {/* canvas stack */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={() => { lastTouch.current = null; }}
        style={{ flex: 1, position: "relative", overflow: "hidden", cursor: dragging.current ? "grabbing" : "grab" }}
      >
        <canvas ref={bgRef}    width={W} height={H} style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} />
        <canvas ref={nodeRef}  width={W} height={H} style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} />
        <canvas ref={sweepRef} width={W} height={H} style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none" }} />

        {Object.keys(nodes).length === 0 && (
          <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"rgba(4,10,4,0.7)" }}>
            <div style={{ fontFamily:"monospace", fontSize:11, color:"rgba(0,180,60,0.4)", letterSpacing:4, marginBottom:8 }}>NO NODE DATA</div>
            <div style={{ fontFamily:"monospace", fontSize:9, color:"rgba(0,100,30,0.4)", letterSpacing:3 }}>CLICK LOAD NODES TO INITIALIZE MAP</div>
          </div>
        )}
        {scanning && (
          <div style={{ position:"absolute", top:10, right:10, display:"flex", alignItems:"center", gap:6, background:"rgba(0,0,0,0.7)", border:"1px solid #1a4a1a", padding:"5px 12px" }}>
            <div style={{ width:6, height:6, borderRadius:"50%", background:"#00ff55", boxShadow:"0 0 8px #00ff55" }} />
            <span style={{ fontFamily:"monospace", fontSize:10, color:"#00ff55", letterSpacing:2 }}>SCANNING</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Heatmap panel ─── */
function HeatPanel({ logs }) {
  const grouped = {};
  logs.forEach(l => {
    if (!grouped[l.node_id]) grouped[l.node_id] = [];
    grouped[l.node_id].push(l.status);
  });
  const nodeIds = Object.keys(grouped).sort();
  const maxCols = Math.max(...nodeIds.map(id => grouped[id].length), 1);
  const CELL = 10, LW = 52, PAD = 6;
  const cW = LW + maxCols * CELL + PAD * 2;
  const cH = nodeIds.length * (CELL + 2) + PAD * 2 + 20;
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || nodeIds.length === 0) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#040a04";
    ctx.fillRect(0, 0, cW, cH);
    nodeIds.forEach((nid, ri) => {
      const y = PAD + ri * (CELL + 2);
      ctx.fillStyle = "rgba(0,80,20,0.3)";
      ctx.fillRect(0, y, LW, CELL);
      ctx.fillStyle = "#2a6a3a";
      ctx.font = "7px monospace";
      ctx.fillText(nid, 3, y + CELL - 2);
      grouped[nid].forEach((status, ci) => {
        const x = LW + PAD + ci * CELL;
        const c = status === "anomaly" ? "#ff3300" : status === "suspicious" ? "#ffaa00" : "#00cc44";
        ctx.fillStyle = c + (status === "normal" ? "55" : "cc");
        ctx.fillRect(x+1, y+1, CELL-2, CELL-2);
        if (status === "anomaly") {
          ctx.shadowColor = "#ff3300"; ctx.shadowBlur = 4;
          ctx.fillRect(x+1, y+1, CELL-2, CELL-2);
          ctx.shadowBlur = 0;
        }
      });
    });
    const ly = cH - 12;
    [["#00cc44","Normal"],["#ffaa00","Suspect"],["#ff3300","Anomaly"]].forEach(([c, l], i) => {
      ctx.fillStyle = c; ctx.fillRect(4 + i*68, ly-7, 8, 8);
      ctx.fillStyle = "#2a6a3a"; ctx.font = "7px monospace";
      ctx.fillText(l, 16 + i*68, ly);
    });
  }, [logs]);

  if (nodeIds.length === 0) return (
    <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center" }}>
      <span style={{ fontFamily:"monospace", fontSize:9, color:"#1a4a1a", letterSpacing:2 }}>AWAITING DATA</span>
    </div>
  );
  return (
    <div style={{ overflow:"auto", flex:1 }}>
      <canvas ref={canvasRef} width={cW} height={cH} style={{ display:"block" }} />
    </div>
  );
}

/* ══════════════════════════════
   MAIN APP
══════════════════════════════ */
export default function App() {
  const [nodes, setNodes]       = useState({});
  const [showConsole, setConsole] = useState(false);
  const [activePanel, setPanel] = useState("map");

  const { logs, verdict, connected, progress, scanning, error, start, stop } =
    useWebSocket(WS_URL);

  const loadNodes = async () => {
    try {
      const res = await fetch(`${REST_URL}/nodes`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setNodes(await res.json());
    } catch (e) { console.error("loadNodes failed:", e); }
  };

  const anomalyCount    = logs.filter(l => l.status === "anomaly").length;
  const suspiciousCount = logs.filter(l => l.status === "suspicious").length;
  const normalCount     = logs.filter(l => l.status === "normal").length;

  const navItems = [
    { id:"map",     label:"THE MAP"  },
    { id:"heatmap", label:"HEATMAP"  },
    { id:"verdict", label:"VERDICT"  },
  ];

  const styles = `
    * { box-sizing:border-box; margin:0; padding:0; }
    body { background:#080f08; overflow:hidden; }
    ::-webkit-scrollbar { width:4px; height:4px; }
    ::-webkit-scrollbar-track { background:#040a04; }
    ::-webkit-scrollbar-thumb { background:#1a4a1a; }
    @keyframes ticker { from { transform:translateX(0); } to { transform:translateX(-100%); } }
    @keyframes blink   { 0%,100%{opacity:1} 50%{opacity:0.3} }
    .nav-tab { padding:6px 20px; cursor:pointer; border:1px solid transparent; font-family:monospace; font-size:11px; letter-spacing:2px; color:#2a6a3a; transition:all 0.2s; background:transparent; }
    .nav-tab:hover { color:#4aff88; border-color:#1a4a1a; }
    .nav-tab.active { color:#4aff88; border:1px solid #2a8a3a; background:rgba(0,100,30,0.15); }
    .side-btn { display:flex; align-items:center; gap:10px; padding:10px 16px; cursor:pointer; font-family:monospace; font-size:11px; letter-spacing:2px; color:#2a8a3a; border:none; background:transparent; border-left:2px solid transparent; transition:all 0.15s; width:100%; text-align:left; }
    .side-btn:hover { color:#4aff88; border-left-color:#4aff88; background:rgba(0,100,30,0.1); }
    .side-btn.active { color:#4aff88; border-left-color:#4aff88; }
    .side-btn:disabled,.side-btn.disabled { opacity:0.3; cursor:not-allowed; }
  `;

  return (
    <>
      <style>{styles}</style>
      <div style={{ height:"100vh", background:"#080f08", color:"#4aff88", display:"flex", flexDirection:"column", fontFamily:"monospace", overflow:"hidden" }}>

        {/* TOP NAV */}
        <nav style={{ background:"#040a04", borderBottom:"1px solid #1a3a1a", height:44, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 0 0 16px", flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:16 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:"#4aff88", boxShadow:"0 0 8px #4aff88", animation:"blink 2s infinite" }} />
              <span style={{ fontSize:13, fontWeight:700, letterSpacing:3, color:"#4aff88" }}>D-SENTINE</span>
              <span style={{ fontSize:9, color:"#1a6a2a", border:"1px solid #1a4a1a", padding:"1px 5px", letterSpacing:1 }}>BETA</span>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:2 }}>
            {navItems.map(({ id, label }) => (
              <button key={id} className={`nav-tab${activePanel===id?" active":""}`} onClick={() => setPanel(id)}>{label}</button>
            ))}
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:16, paddingRight:16 }}>
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <div style={{ width:6, height:6, borderRadius:"50%", background:connected?"#4aff88":"#444", boxShadow:connected?"0 0 6px #4aff88":"none" }} />
              <span style={{ fontSize:9, color:connected?"#4aff88":"#444", letterSpacing:2 }}>{connected?"ONLINE":"OFFLINE"}</span>
            </div>
            <Clock />
          </div>
        </nav>

        {/* MAIN */}
        <div style={{ flex:1, display:"flex", overflow:"hidden" }}>

          {/* LEFT SIDEBAR */}
          <div style={{ width:180, background:"rgba(4,10,4,0.95)", borderRight:"1px solid #1a3a1a", display:"flex", flexDirection:"column", flexShrink:0 }}>
            <div style={{ padding:"12px 16px", borderBottom:"1px solid #1a3a1a" }}>
              {logs.length > 0 ? [
                { label:"TOTAL",      value:logs.length,     color:"#4aff88" },
                { label:"NORMAL",     value:normalCount,     color:"#00cc44" },
                { label:"SUSPICIOUS", value:suspiciousCount, color:"#ffaa00" },
                { label:"ANOMALIES",  value:anomalyCount,    color:"#ff3300" },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5 }}>
                  <span style={{ fontSize:9, color:"#2a6a3a", letterSpacing:2 }}>{label}</span>
                  <span style={{ fontSize:16, fontWeight:700, color }}>{value}</span>
                </div>
              )) : <span style={{ fontSize:9, color:"#1a4a1a", letterSpacing:2 }}>NO DATA</span>}
            </div>

            <div style={{ padding:"8px 0", borderBottom:"1px solid #1a3a1a" }}>
              {[
                { icon:"◈", label:"NODES",   action:loadNodes },
                { icon:"▶", label:"SCAN",    action:start,                   disabled:scanning },
                { icon:"■", label:"ABORT",   action:stop,                    disabled:!scanning },
                { icon:"🕵",label:"CONSOLE", action:()=>setConsole(!showConsole), active:showConsole },
              ].map(({ icon, label, action, disabled, active }) => (
                <button key={label}
                  className={`side-btn${active?" active":""}${disabled?" disabled":""}`}
                  onClick={disabled ? undefined : action}
                  disabled={disabled}
                >
                  <span style={{ fontSize:12 }}>{icon}</span>
                  <span>{label}</span>
                  {label==="SCAN" && scanning && <span style={{ marginLeft:"auto", fontSize:8, color:"#4aff88", animation:"blink 1s infinite" }}>●</span>}
                </button>
              ))}
            </div>

            {(scanning || progress > 0) && (
              <div style={{ padding:"10px 16px", borderBottom:"1px solid #1a3a1a" }}>
                <div style={{ fontSize:9, color:"#2a6a3a", letterSpacing:2, marginBottom:5 }}>SCAN PROGRESS</div>
                <div style={{ background:"#0a180a", height:4, borderRadius:2, overflow:"hidden", border:"1px solid #1a4a1a" }}>
                  <div style={{ height:"100%", width:`${progress}%`, background:"linear-gradient(90deg,#1a8a3a,#4aff88)", transition:"width 0.3s" }} />
                </div>
                <div style={{ fontSize:10, color:"#4aff88", marginTop:4 }}>{progress}%</div>
              </div>
            )}

            {error && <div style={{ padding:"8px 16px", fontSize:9, color:"#ff4444", letterSpacing:1 }}>✕ {error}</div>}
            {Object.keys(nodes).length > 0 && (
              <div style={{ padding:"8px 16px", fontSize:9, color:"#2a6a3a", letterSpacing:2 }}>{Object.keys(nodes).length} NODES LOADED</div>
            )}

            <div style={{ flex:1 }} />
            <div style={{ padding:"10px 16px", borderTop:"1px solid #1a3a1a", fontSize:8, color:"#1a4a1a", letterSpacing:2 }}>
              D-SENTINE v2.0<br />CLASSIFIED
            </div>
          </div>

          {/* CENTER */}
          <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
            {activePanel === "map" && <CityMap nodes={nodes} logs={logs} scanning={scanning} />}

            {activePanel === "heatmap" && (
              <div style={{ flex:1, display:"flex", flexDirection:"column", background:"#040a04", overflow:"hidden" }}>
                <div style={{ padding:"10px 16px", borderBottom:"1px solid #1a3a1a", fontSize:10, color:"#4aff88", letterSpacing:3 }}>▦ TIME-BASED THREAT HEATMAP</div>
                <HeatPanel logs={logs} />
              </div>
            )}

            {activePanel === "verdict" && verdict && (
              <div style={{ flex:1, overflow:"auto", background:"#040a04", padding:24 }}>
                <div style={{ fontSize:9, color:"#ff3300", letterSpacing:3, marginBottom:20, display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:6, height:6, borderRadius:"50%", background:"#ff3300", boxShadow:"0 0 8px #ff3300", animation:"blink 1s infinite" }} />
                  THREAT ASSESSMENT COMPLETE
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:20 }}>
                  {[
                    { label:"ATTACK VECTOR", value:verdict.attack_summary.replace(/_/g," "), color:"#ffaa00" },
                    { label:"THREAT LEVEL",  value:`${(verdict.threat_level*100).toFixed(1)}%`, color:"#ff3300" },
                    { label:"CLUSTERS",      value:verdict.clusters.length, color:"#4aff88" },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ background:"#060e06", border:"1px solid #1a4a1a", padding:"14px 16px" }}>
                      <div style={{ fontSize:8, color:"#2a6a3a", letterSpacing:3, marginBottom:6 }}>{label}</div>
                      <div style={{ fontSize:22, fontWeight:700, color }}>{value}</div>
                    </div>
                  ))}
                </div>
                {verdict.clusters.map(c => (
                  <div key={c.cluster_id} style={{ background:"#060e06", border:"1px solid #1a4a1a", padding:"10px 14px", marginBottom:8 }}>
                    <div style={{ color:"#ff6644", fontSize:10, marginBottom:4, letterSpacing:2 }}>CLUSTER-{c.cluster_id} · {c.attack_type.replace(/_/g," ")}</div>
                    <div style={{ color:"#2a8a3a", fontSize:10 }}>{c.members.join(" · ")}</div>
                    <div style={{ color:"#1a4a1a", fontSize:9, marginTop:3 }}>R:{c.R_k} T:{c.T_k} B:{c.B_k}</div>
                  </div>
                ))}
              </div>
            )}

            {activePanel === "verdict" && !verdict && (
              <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", background:"#040a04" }}>
                <span style={{ fontSize:10, color:"#1a4a1a", letterSpacing:3 }}>RUN A SCAN TO SEE VERDICT</span>
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR — legend only */}
          <div style={{ width:130, background:"rgba(4,10,4,0.95)", borderLeft:"1px solid #1a3a1a", display:"flex", flexDirection:"column", flexShrink:0, padding:"12px 14px" }}>
            <div style={{ fontSize:8, color:"#1a6a2a", letterSpacing:3, marginBottom:10 }}>LEGEND</div>
            {[
              { c:"#00ee55", label:"Normal"     },
              { c:"#ffaa00", label:"Suspicious" },
              { c:"#ff4400", label:"Anomaly"    },
            ].map(({ c, label }) => (
              <div key={label} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
                <div style={{ width:10, height:10, borderRadius:"50%", background:c, boxShadow:`0 0 6px ${c}`, flexShrink:0 }} />
                <span style={{ fontSize:8, color:"#2a6a3a", letterSpacing:1 }}>{label}</span>
              </div>
            ))}
            <div style={{ marginTop:"auto", fontSize:8, color:"#1a6a2a", lineHeight:1.8, letterSpacing:1 }}>
              28° 42.00 N<br />77° 12.00 E
            </div>
          </div>
        </div>

        {/* CONSOLE */}
        {showConsole && (
          <div style={{ height:180, background:"#020602", borderTop:"1px solid #1a3a1a", display:"flex", flexDirection:"column", flexShrink:0 }}>
            <div style={{ padding:"6px 16px", borderBottom:"1px solid #1a3a1a", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <span style={{ fontSize:9, color:"#4aff88", letterSpacing:3 }}>◈ INVESTIGATION CONSOLE</span>
              <span style={{ fontSize:9, color:"#2a6a3a" }}>{logs.length} EVENTS</span>
            </div>
            <div style={{ flex:1, overflow:"auto", padding:"6px 16px", fontFamily:"monospace", fontSize:10, lineHeight:1.7 }}>
              {logs.length === 0 && <span style={{ color:"#1a4a1a" }}>_ awaiting scan...</span>}
              {logs.slice(-80).map((log, i) => (
                <div key={i} style={{ color: log.status==="anomaly"?"#ff6655":log.status==="suspicious"?"#ffcc55":"#2a8a3a" }}>
                  <span style={{ color:"#1a4a1a" }}>[{log.timestamp}] </span>
                  <span style={{ color:"#2a7a4a" }}>{log.node_id} </span>
                  {log.status==="anomaly"?"✕ ANOMALY":log.status==="suspicious"?"⚠ SUSPICIOUS":"✓ NORMAL"}
                  <span style={{ color:"#1a4a1a" }}> score:{log.score?.toFixed(3)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <Ticker logs={logs} scanning={scanning} verdict={verdict} />
      </div>
    </>
  );
}