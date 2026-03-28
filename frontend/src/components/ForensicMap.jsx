// frontend/src/components/ForensicMap.jsx
import { useEffect, useRef } from "react";

const WIDTH  = 900;
const HEIGHT = 600;

export default function ForensicMap({ nodes, logs, scanning }) {
  const canvasRef = useRef(null);

  const statusMap = {};
  logs.forEach((l) => { statusMap[l.node_id] = l.status; });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // ── BACKGROUND ──
    ctx.fillStyle = "#1a2635";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // ── WATER BODIES (like google maps blue areas) ──
    ctx.fillStyle = "#1e3a52";
    ctx.beginPath();
    ctx.ellipse(120, 480, 100, 60, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(780, 100, 80, 45, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Water label
    ctx.fillStyle = "#4a90b8";
    ctx.font = "italic 11px sans-serif";
    ctx.fillText("Sector Lake", 75, 483);
    ctx.fillText("North Bay", 745, 103);

    // ── PARKS (green areas) ──
    const parks = [
      [600, 400, 120, 80],
      [50,  150, 90,  60],
      [700, 280, 70,  50],
    ];
    parks.forEach(([x, y, w, h]) => {
      ctx.fillStyle = "#1f3326";
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.fill();
      ctx.fillStyle = "#2d4a35";
      ctx.font = "10px sans-serif";
      ctx.fillText("🌳 Park", x + 10, y + h/2 + 4);
    });

    // ── CITY BLOCKS ──
    const blocks = [
      // Zone A - top left
      [60,  40,  110, 70,  "#232f3e"],
      [190, 30,  90,  55,  "#1e2a38"],
      [60,  130, 80,  60,  "#252e3d"],
      [160, 120, 120, 65,  "#1f2d3c"],

      // Zone B - top right
      [420, 35,  130, 70,  "#232f3e"],
      [570, 25,  100, 80,  "#1e2a38"],
      [690, 40,  120, 65,  "#252e3d"],
      [820, 30,  60,  90,  "#1f2d3c"],

      // Zone C - middle
      [200, 220, 110, 80,  "#232f3e"],
      [330, 210, 130, 90,  "#1e2a38"],
      [480, 200, 100, 85,  "#252e3d"],
      [750, 210, 110, 75,  "#1f2d3c"],

      // Zone D - bottom
      [70,  360, 100, 70,  "#232f3e"],
      [190, 370, 120, 65,  "#1e2a38"],
      [340, 355, 100, 80,  "#252e3d"],
      [460, 360, 130, 70,  "#1f2d3c"],
      [750, 350, 100, 80,  "#232f3e"],
      [860, 360, 60,  70,  "#1e2a38"],

      // Zone E - bottom right
      [500, 460, 110, 70,  "#232f3e"],
      [630, 450, 100, 80,  "#1e2a38"],
      [750, 460, 80,  65,  "#252e3d"],
    ];

    blocks.forEach(([x, y, w, h, color]) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 3);
      ctx.fill();
      // Building shadow
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(x + w, y + 3, 4, h);
      ctx.fillRect(x + 3, y + h, w, 4);
    });

    // ── MAJOR ROADS ──
    const majorRoads = [
      [0, 170, WIDTH, 170],
      [0, 330, WIDTH, 330],
      [0, 490, WIDTH, 490],
      [170, 0, 170, HEIGHT],
      [390, 0, 390, HEIGHT],
      [620, 0, 620, HEIGHT],
      [820, 0, 820, HEIGHT],
    ];

    majorRoads.forEach(([x1, y1, x2, y2]) => {
      // Road shadow
      ctx.strokeStyle = "#111a27";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      // Road surface
      ctx.strokeStyle = "#263040";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      // Road center line
      ctx.strokeStyle = "#2a3a4a";
      ctx.lineWidth = 1;
      ctx.setLineDash([15, 10]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // ── MINOR ROADS ──
    const minorRoads = [
      [0, 80,  WIDTH, 80],
      [0, 260, WIDTH, 260],
      [0, 420, WIDTH, 420],
      [80,  0, 80,  HEIGHT],
      [280, 0, 280, HEIGHT],
      [500, 0, 500, HEIGHT],
      [720, 0, 720, HEIGHT],
    ];

    minorRoads.forEach(([x1, y1, x2, y2]) => {
      ctx.strokeStyle = "#1e2d3e";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });

    // ── ZONE LABELS ──
    const zones = [
      [20,  20,  "ZONE A"],
      [430, 20,  "ZONE B"],
      [210, 195, "ZONE C"],
      [80,  345, "ZONE D"],
      [510, 440, "ZONE E"],
    ];
    zones.forEach(([x, y, label]) => {
      ctx.fillStyle = "rgba(100,160,200,0.15)";
      ctx.font = "bold 11px monospace";
      ctx.fillText(label, x, y);
    });

    // ── NODES ──
    Object.entries(nodes).forEach(([id, info]) => {
      const px = (parseFloat(info.x_coord) / 100) * WIDTH;
      const py = (parseFloat(info.y_coord) / 100) * HEIGHT;
      const status = statusMap[id] || "normal";

      const color =
        status === "anomaly"    ? "#ef4444" :
        status === "suspicious" ? "#f59e0b" :
        "#22c55e";

      // Outer pulse ring for anomaly/suspicious
      if (status !== "normal") {
        ctx.beginPath();
        ctx.arc(px, py, 16, 0, Math.PI * 2);
        ctx.fillStyle = color + "22";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, 11, 0, Math.PI * 2);
        ctx.fillStyle = color + "44";
        ctx.fill();
      }

      // Node shadow
      ctx.shadowColor = color;
      ctx.shadowBlur  = status !== "normal" ? 25 : 8;

      // White border circle
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fillStyle = "white";
      ctx.fill();

      // Colored inner circle
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Node label bubble
      const label = id;
      const labelW = label.length * 6 + 10;
      ctx.fillStyle = "rgba(10,15,30,0.85)";
      ctx.beginPath();
      ctx.roundRect(px + 10, py - 10, labelW, 16, 4);
      ctx.fill();
      ctx.fillStyle = status === "anomaly" ? "#fca5a5"
                    : status === "suspicious" ? "#fcd34d"
                    : "#94a3b8";
      ctx.font = "bold 9px monospace";
      ctx.fillText(label, px + 15, py + 1);
    });

    // ── SCANNING SWEEP LINE ──
    if (scanning) {
      const now = Date.now();
      const sweepX = (now % 3000) / 3000 * WIDTH;

      const gradient = ctx.createLinearGradient(sweepX - 60, 0, sweepX + 10, 0);
      gradient.addColorStop(0, "rgba(0,255,255,0)");
      gradient.addColorStop(0.7, "rgba(0,255,255,0.08)");
      gradient.addColorStop(1, "rgba(0,255,255,0.3)");

      ctx.fillStyle = gradient;
      ctx.fillRect(sweepX - 60, 0, 70, HEIGHT);

      ctx.strokeStyle = "rgba(0,255,255,0.6)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sweepX, 0);
      ctx.lineTo(sweepX, HEIGHT);
      ctx.stroke();
    }

    // ── LEGEND ──
    const legendItems = [
      { color: "#22c55e", label: "Normal" },
      { color: "#f59e0b", label: "Suspicious" },
      { color: "#ef4444", label: "Anomaly" },
    ];
    ctx.fillStyle = "rgba(10,15,30,0.8)";
    ctx.beginPath();
    ctx.roundRect(10, HEIGHT - 80, 130, 72, 8);
    ctx.fill();
    ctx.strokeStyle = "#1e3a5f";
    ctx.lineWidth = 1;
    ctx.stroke();

    legendItems.forEach(({ color, label }, i) => {
      const ly = HEIGHT - 65 + i * 22;
      ctx.beginPath();
      ctx.arc(26, ly, 6, 0, Math.PI * 2);
      ctx.fillStyle = "white";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(26, ly, 4, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px monospace";
      ctx.fillText(label, 38, ly + 4);
    });

  }, [nodes, logs, scanning]);

  // Animate scanning sweep
  useEffect(() => {
    if (!scanning) return;
    let frame;
    const animate = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        // Trigger redraw by dispatching a fake state update
        canvas.dispatchEvent(new Event("redraw"));
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [scanning]);

  return (
    <div className="rounded-2xl border border-[#1e3a5f] overflow-hidden
                    shadow-xl shadow-cyan-900/20">
      {/* Map Header */}
      <div className="bg-[#0d1526] px-4 py-2.5 flex items-center 
                      justify-between border-b border-[#1e3a5f]">
        <div className="flex items-center gap-2">
          <span className="text-lg">🗺️</span>
          <span className="text-cyan-400 font-mono text-sm font-bold">
            FORENSIC CITY MAP
          </span>
        </div>
        <div className="flex items-center gap-3">
          {scanning && (
            <span className="text-cyan-400 font-mono text-xs animate-pulse">
              ⚡ LIVE SCAN
            </span>
          )}
          <span className="text-slate-500 font-mono text-xs">
            {Object.keys(nodes).length} nodes
          </span>
        </div>
      </div>

      {/* Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          className="block w-full"
        />

        {/* Empty state */}
        {Object.keys(nodes).length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center
                          justify-center bg-[#0a0f1e]/80">
            <span className="text-5xl mb-3">🗺️</span>
            <p className="text-slate-400 font-mono text-sm">
              Click "Load Nodes" to initialize map
            </p>
          </div>
        )}
      </div>
    </div>
  );
}