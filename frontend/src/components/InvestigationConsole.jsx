// frontend/src/components/InvestigationConsole.jsx
import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function InvestigationConsole({ logs, scanning, error }) {

  const bottomRef = useRef(null);

  // Auto scroll to bottom as new logs arrive
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  // Show last 50 logs
  const recent = logs.slice(-50);

  const getColor = (status) => {
    if (status === "anomaly")    return "text-red-400";
    if (status === "suspicious") return "text-yellow-400";
    return "text-green-600";
  };

  const getPrefix = (status) => {
    if (status === "anomaly")    return "🔴 ANOMALY";
    if (status === "suspicious") return "🟡 SUSPICIOUS";
    return "🟢 NORMAL";
  };

  return (
    <div className="rounded-xl border border-slate-700 overflow-hidden">

      {/* Header */}
      <div className="bg-slate-800 px-4 py-2 flex items-center justify-between">
        <span className="text-cyan-400 font-mono text-sm">
          🕵️ Investigation Console
        </span>
        <div className="flex items-center gap-2">
          {scanning && (
            <span className="text-yellow-400 font-mono text-xs animate-pulse">
              ● SCANNING...
            </span>
          )}
          {!scanning && logs.length > 0 && (
            <span className="text-green-400 font-mono text-xs">
              ● SCAN COMPLETE
            </span>
          )}
          <span className="text-slate-500 font-mono text-xs">
            {logs.length} logs
          </span>
        </div>
      </div>

      {/* Console body */}
      <div className="bg-black h-64 overflow-y-auto p-3 font-mono text-xs">

        {/* Empty state */}
        {logs.length === 0 && !error && (
          <p className="text-slate-600">
            Waiting for scan to start...
          </p>
        )}

        {/* Error state */}
        {error && (
          <p className="text-red-500">
            ❌ ERROR: {error}
          </p>
        )}

        {/* Log entries */}
        <AnimatePresence initial={false}>
          {recent.map((log, i) => (
            <motion.div
              key={log.timestamp + log.node_id + i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className={`mb-1 leading-relaxed ${getColor(log.status)}`}
            >
              <span className="text-slate-600">
                [{log.timestamp}]
              </span>
              {" "}
              <span className="text-slate-300">
                {log.node_id}
              </span>
              {" → "}
              <span>
                {getPrefix(log.status)}
              </span>
              {" "}
              <span className="text-slate-500">
                score:{log.score} z:{log.z_score}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Auto scroll anchor */}
        <div ref={bottomRef} />
      </div>

    </div>
  );
}