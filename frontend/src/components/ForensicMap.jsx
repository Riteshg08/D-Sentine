// frontend/src/components/ForensicMap.jsx
import { useEffect, useRef } from "react";

const WIDTH  = 800;
const HEIGHT = 500;

export default function ForensicMap({ nodes, logs }) {

  const canvasRef = useRef(null);

  // Build latest status for each node from logs
  const statusMap = {};
  logs.forEach((l) => {
    statusMap[l.node_id] = l.status;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // ----------------------------------------
    // Layer 1: Background city grid
    // ----------------------------------------
    ctx.fillStyle = "#060d1f";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Vertical grid lines
    ctx.strokeStyle = "#0f2040";
    ctx.lineWidth = 1;
    for (let x = 0; x < WIDTH; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, HEIGHT);
      ctx.stroke();
    }

    // Horizontal grid lines
    for (let y = 0; y < HEIGHT; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }

    // City blocks (random rectangles for city feel)
    ctx.fillStyle = "#0a1628";
    const blocks = [
      [50, 50, 120, 80],   [200, 30, 100, 60],
      [350, 80, 150, 90],  [520, 40, 80, 70],
      [650, 60, 100, 80],  [30, 200, 90, 100],
      [180, 220, 130, 80], [360, 180, 110, 120],
      [500, 200, 140, 90], [670, 180, 90, 110],
      [60, 350, 110, 90],  [220, 340, 100, 80],
      [380, 360, 130, 70], [540, 330, 100, 100],
      [680, 350, 80, 90],
    ];
    blocks.forEach(([x, y, w, h]) => {
      ctx.fillRect(x, y, w, h);
    });

    // Roads between blocks
    ctx.strokeStyle = "#112244";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 160);  ctx.lineTo(WIDTH, 160);  ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 320);  ctx.lineTo(WIDTH, 320);  ctx.stroke();
    ctx.beginPath(); ctx.moveTo(160, 0);  ctx.lineTo(160, HEIGHT); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(340, 0);  ctx.lineTo(340, HEIGHT); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(520, 0);  ctx.lineTo(520, HEIGHT); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(680, 0);  ctx.lineTo(680, HEIGHT); ctx.stroke();

    // ----------------------------------------
    // Layer 2: Draw nodes on map
    // ----------------------------------------
    Object.entries(nodes).forEach(([id, info]) => {
      const px = (parseFloat(info.x_coord) / 100) * WIDTH;
      const py = (parseFloat(info.y_coord) / 100) * HEIGHT;
      const status = statusMap[id] || "normal";

      const color =
        status === "anomaly"    ? "#ef4444" :
        status === "suspicious" ? "#f59e0b" :
        "#22c55e";

      // Outer glow ring for anomalies
      if (status !== "normal") {
        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.fillStyle = color + "33";
        ctx.fill();
      }

      // Pulsing shadow
      ctx.shadowColor = color;
      ctx.shadowBlur  = status !== "normal" ? 20 : 6;

      // Node dot
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Node ID label
      ctx.fillStyle = "#94a3b8";
      ctx.font = "9px monospace";
      ctx.fillText(id, px + 8, py + 4);
    });

    // ----------------------------------------
    // Legend
    // ----------------------------------------
    const legend = [
      { color: "#22c55e", label: "Normal" },
      { color: "#f59e0b", label: "Suspicious" },
      { color: "#ef4444", label: "Anomaly" },
    ];
    legend.forEach(({ color, label }, i) => {
      const lx = 10;
      const ly = HEIGHT - 70 + i * 22;
      ctx.beginPath();
      ctx.arc(lx + 6, ly, 5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px monospace";
      ctx.fillText(label, lx + 16, ly + 4);
    });

  }, [nodes, logs]);

  return (
    <div className="rounded-xl border border-slate-700 overflow-hidden">
      <div className="bg-slate-800 px-4 py-2 text-cyan-400 font-mono text-sm">
        🗺 Forensic City Map
      </div>
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        className="block"
      />
    </div>
  );
}