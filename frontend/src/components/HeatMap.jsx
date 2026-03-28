// frontend/src/components/HeatMap.jsx
import { useRef, useEffect } from "react";

const CELL_W = 14;
const CELL_H = 20;
const LABEL_W = 60;
const PADDING = 10;

export default function HeatMap({ logs }) {

  const canvasRef = useRef(null);

  // Group logs by node_id → array of statuses over time
  const grouped = {};
  logs.forEach((l) => {
    if (!grouped[l.node_id]) grouped[l.node_id] = [];
    grouped[l.node_id].push(l.status);
  });

  const nodeIds = Object.keys(grouped).sort();
  const maxCols = Math.max(...nodeIds.map((id) => grouped[id].length), 1);

  const canvasWidth  = LABEL_W + maxCols * CELL_W + PADDING * 2;
  const canvasHeight = nodeIds.length * (CELL_H + 4) + PADDING * 2 + 30;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || nodeIds.length === 0) return;
    const ctx = canvas.getContext("2d");

    // Background
    ctx.fillStyle = "#060d1f";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Title row
    ctx.fillStyle = "#475569";
    ctx.font = "10px monospace";
    ctx.fillText("NODE", PADDING, PADDING + 14);
    ctx.fillText("TIME →", LABEL_W + PADDING, PADDING + 14);

    // Draw each node row
    nodeIds.forEach((nid, rowIdx) => {
      const y = PADDING + 30 + rowIdx * (CELL_H + 4);

      // Node label
      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px monospace";
      ctx.fillText(nid, PADDING, y + CELL_H - 6);

      // Status cells
      grouped[nid].forEach((status, colIdx) => {
        const x = LABEL_W + PADDING + colIdx * CELL_W;

        const color =
          status === "anomaly"    ? "#ef4444" :
          status === "suspicious" ? "#f59e0b" :
          "#22c55e";

        // Cell fill
        ctx.fillStyle = color + "cc";
        ctx.fillRect(x + 1, y, CELL_W - 2, CELL_H - 2);

        // Glow for anomaly
        if (status === "anomaly") {
          ctx.shadowColor = "#ef4444";
          ctx.shadowBlur  = 6;
          ctx.fillRect(x + 1, y, CELL_W - 2, CELL_H - 2);
          ctx.shadowBlur = 0;
        }
      });
    });

    // Color scale legend at bottom
    const legendY = canvasHeight - 14;
    const legendItems = [
      { color: "#22c55e", label: "Normal" },
      { color: "#f59e0b", label: "Suspicious" },
      { color: "#ef4444", label: "Anomaly" },
    ];
    let legendX = PADDING;
    legendItems.forEach(({ color, label }) => {
      ctx.fillStyle = color;
      ctx.fillRect(legendX, legendY - 10, 12, 12);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px monospace";
      ctx.fillText(label, legendX + 16, legendY);
      legendX += 90;
    });

  }, [logs]);

  return (
    <div className="rounded-xl border border-slate-700 overflow-hidden">
      <div className="bg-slate-800 px-4 py-2 text-cyan-400 font-mono text-sm">
        🔥 Time-Based Threat Heatmap
      </div>
      <div className="overflow-auto bg-slate-950 max-h-64">
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
        />
      </div>
    </div>
  );
}