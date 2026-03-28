// frontend/src/components/HeatMap.jsx
import { useRef, useEffect } from "react";

const CELL_W  = 16;
const CELL_H  = 22;
const LABEL_W = 65;
const PADDING = 12;
const HEADER  = 35;

export default function HeatMap({ logs }) {

  const canvasRef = useRef(null);

  // Group logs by node_id
  const grouped = {};
  logs.forEach((l) => {
    if (!grouped[l.node_id]) grouped[l.node_id] = [];
    grouped[l.node_id].push({ status: l.status, score: l.score });
  });

  const nodeIds   = Object.keys(grouped).sort();
  const maxCols   = Math.max(...nodeIds.map((id) => grouped[id].length), 1);
  const canvasW   = LABEL_W + maxCols * CELL_W + PADDING * 2;
  const canvasH   = HEADER + nodeIds.length * (CELL_H + 3) + PADDING * 2 + 30;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || nodeIds.length === 0) return;
    const ctx = canvas.getContext("2d");

    // ── BACKGROUND ──
    ctx.fillStyle = "#080e1d";
    ctx.fillRect(0, 0, canvasW, canvasH);

    // ── HEADER ROW ──
    ctx.fillStyle = "#0d1526";
    ctx.fillRect(0, 0, canvasW, HEADER);
    ctx.strokeStyle = "#1e3a5f";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, HEADER);
    ctx.lineTo(canvasW, HEADER);
    ctx.stroke();

    ctx.fillStyle = "#475569";
    ctx.font      = "bold 10px monospace";
    ctx.fillText("NODE", PADDING, HEADER - 10);
    ctx.fillText("TIME AXIS →", LABEL_W + PADDING, HEADER - 10);

    // ── TIME MARKERS ──
    const markerStep = Math.max(1, Math.floor(maxCols / 10));
    for (let col = 0; col < maxCols; col += markerStep) {
      const x = LABEL_W + PADDING + col * CELL_W;
      ctx.fillStyle = "#334155";
      ctx.font      = "8px monospace";
      ctx.fillText(col, x, HEADER - 1);
    }

    // ── GRID LINES ──
    nodeIds.forEach((_, rowIdx) => {
      const y = HEADER + PADDING + rowIdx * (CELL_H + 3);
      if (rowIdx % 2 === 0) {
        ctx.fillStyle = "rgba(255,255,255,0.015)";
        ctx.fillRect(0, y, canvasW, CELL_H + 3);
      }
    });

    // ── CELLS ──
    nodeIds.forEach((nid, rowIdx) => {
      const y = HEADER + PADDING + rowIdx * (CELL_H + 3);

      // Node label background
      ctx.fillStyle = "#0d1526";
      ctx.fillRect(0, y, LABEL_W, CELL_H);

      // Node label text
      ctx.fillStyle = "#64748b";
      ctx.font      = "bold 10px monospace";
      ctx.fillText(nid, PADDING, y + CELL_H - 6);

      // Separator line
      ctx.strokeStyle = "#1a2a3e";
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.moveTo(LABEL_W, y);
      ctx.lineTo(LABEL_W, y + CELL_H);
      ctx.stroke();

      // Status cells
      grouped[nid].forEach(({ status, score }, colIdx) => {
        const x = LABEL_W + PADDING + colIdx * CELL_W;

        const baseColor =
          status === "anomaly"    ? "#ef4444" :
          status === "suspicious" ? "#f59e0b" :
          "#22c55e";

        const opacity =
          status === "anomaly"    ? "ee" :
          status === "suspicious" ? "cc" :
          "55";

        // Cell background
        ctx.fillStyle = baseColor + opacity;
        ctx.beginPath();
        ctx.roundRect(x + 1, y + 2, CELL_W - 2, CELL_H - 4, 2);
        ctx.fill();

        // Glow for anomaly
        if (status === "anomaly") {
          ctx.shadowColor = "#ef4444";
          ctx.shadowBlur  = 8;
          ctx.fillStyle   = "#ef4444aa";
          ctx.beginPath();
          ctx.roundRect(x + 1, y + 2, CELL_W - 2, CELL_H - 4, 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Score bar inside cell
        const barH = Math.min(Math.floor((score / 5) * (CELL_H - 6)), CELL_H - 6);
        ctx.fillStyle = "rgba(255,255,255,0.25)";
        ctx.fillRect(x + CELL_W - 4, y + CELL_H - 4 - barH, 2, barH);
      });
    });

    // ── LEGEND ──
    const legendY = canvasH - 18;
    ctx.fillStyle = "#0d1526";
    ctx.fillRect(0, legendY - 14, canvasW, 22);
    ctx.strokeStyle = "#1e3a5f";
    ctx.lineWidth   = 1;
    ctx.beginPath();
    ctx.moveTo(0, legendY - 14);
    ctx.lineTo(canvasW, legendY - 14);
    ctx.stroke();

    const legendItems = [
      { color: "#22c55e", label: "Normal" },
      { color: "#f59e0b", label: "Suspicious" },
      { color: "#ef4444", label: "Anomaly" },
    ];
    let lx = PADDING;
    legendItems.forEach(({ color, label }) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(lx, legendY - 8, 10, 10, 2);
      ctx.fill();
      ctx.fillStyle = "#64748b";
      ctx.font      = "10px monospace";
      ctx.fillText(label, lx + 14, legendY);
      lx += 90;
    });

    // Score bar legend
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(lx, legendY - 8, 3, 10);
    ctx.fillStyle = "#64748b";
    ctx.font      = "10px monospace";
    ctx.fillText("Score intensity", lx + 8, legendY);

  }, [logs]);

  return (
    <div className="rounded-2xl border border-[#1e3a5f] overflow-hidden
                    shadow-xl shadow-cyan-900/20 flex flex-col">

      {/* Header */}
      <div className="bg-[#0d1526] px-4 py-2.5 flex items-center
                      justify-between border-b border-[#1e3a5f]">
        <div className="flex items-center gap-2">
          <span className="text-lg">🔥</span>
          <span className="text-cyan-400 font-mono text-sm font-bold">
            TIME-BASED THREAT HEATMAP
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-500 font-mono text-xs">
            {nodeIds.length} nodes × {Math.max(...nodeIds.map(
              (id) => grouped[id]?.length || 0), 0)} events
          </span>
        </div>
      </div>

      {/* Canvas scroll area */}
      <div className="overflow-auto bg-[#080e1d] flex-1 max-h-[600px]">
        {nodeIds.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64">
            <span className="text-4xl mb-3">🔥</span>
            <p className="text-slate-500 font-mono text-sm">
              Start scan to see threat heatmap
            </p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            width={canvasW}
            height={canvasH}
            className="block"
          />
        )}
      </div>

      {/* Stats footer */}
      {nodeIds.length > 0 && (
        <div className="bg-[#0d1526] px-4 py-2 border-t border-[#1e3a5f]
                        flex items-center gap-4">
          {[
            {
              color: "text-green-400",
              label: "Normal",
              count: logs.filter((l) => l.status === "normal").length,
            },
            {
              color: "text-yellow-400",
              label: "Suspicious",
              count: logs.filter((l) => l.status === "suspicious").length,
            },
            {
              color: "text-red-400",
              label: "Anomaly",
              count: logs.filter((l) => l.status === "anomaly").length,
            },
          ].map(({ color, label, count }) => (
            <div key={label} className="flex items-center gap-1.5">
              <span className={`font-mono text-xs font-bold ${color}`}>
                {count}
              </span>
              <span className="text-slate-600 font-mono text-xs">
                {label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}