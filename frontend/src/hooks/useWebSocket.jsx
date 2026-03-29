// // frontend/src/hooks/useWebSocket.jsx
// import { useState, useRef, useCallback } from "react";

// export function useWebSocket(url) {
//   const [logs, setLogs]           = useState([]);
//   const [verdict, setVerdict]     = useState(null);
//   const [connected, setConnected] = useState(false);
//   const [progress, setProgress]   = useState(0);
//   const [scanning, setScanning]   = useState(false);
//   const [error, setError]         = useState(null);
//   const [scanTotal, setScanTotal] = useState(0);

//   const ws = useRef(null);

//   const start = useCallback(() => {
//     // Reset everything on new scan
//     setLogs([]);
//     setVerdict(null);
//     setProgress(0);
//     setError(null);
//     setScanning(true);

//     ws.current = new WebSocket(url);

//     ws.current.onopen = () => {
//       setConnected(true);
//       console.log("✅ WebSocket connected");
//     };

//     ws.current.onmessage = (e) => {
//       const msg = JSON.parse(e.data);

//       if (msg.type === "scan_start") {
//         setScanTotal(msg.total);
//       }

//       else if (msg.type === "log_update") {
//         setProgress(msg.progress || 0);
//         setLogs((prev) => {
//           const updated = [...prev, msg.data];
//           // Keep only last 500 logs in memory
//           return updated.slice(-500);
//         });
//       }

//       else if (msg.type === "final_verdict") {
//         setVerdict(msg.data);
//         setScanning(false);
//         setProgress(100);
//       }

//       else if (msg.type === "error") {
//         setError(msg.message);
//         setScanning(false);
//       }
//     };

//     ws.current.onerror = (e) => {
//       setError("WebSocket connection failed. Is the backend running?");
//       setConnected(false);
//       setScanning(false);
//     };

//     ws.current.onclose = () => {
//       setConnected(false);
//       setScanning(false);
//       console.log("🔌 WebSocket closed");
//     };
//   }, [url]);

//   const stop = useCallback(() => {
//     if (ws.current) {
//       ws.current.close();
//     }
//     setScanning(false);
//   }, []);

//   return {
//     logs,
//     verdict,
//     connected,
//     progress,
//     scanning,
//     scanTotal,
//     error,
//     start,
//     stop,
//   };
// }


// frontend/src/hooks/useWebSocket.jsx
// import { useState, useRef, useCallback } from "react";

// export function useWebSocket(url) {
//   const [logs, setLogs]           = useState([]);
//   const [verdict, setVerdict]     = useState(null);
//   const [connected, setConnected] = useState(false);
//   const [progress, setProgress]   = useState(0);
//   const [scanning, setScanning]   = useState(false);
//   const [error, setError]         = useState(null);
//   const [scanTotal, setScanTotal] = useState(0);

//   const ws = useRef(null);

//   const start = useCallback(() => {
//     setLogs([]);
//     setVerdict(null);
//     setProgress(0);
//     setError(null);
//     setScanning(true);

//     ws.current = new WebSocket(url);

//     ws.current.onopen = () => {
//       setConnected(true);
//       console.log("✅ WebSocket connected");
//     };

//     ws.current.onmessage = (e) => {
//       const msg = JSON.parse(e.data);

//       if (msg.type === "scan_start") {
//         setScanTotal(msg.total);
//       }

//       // Legacy single-row update (kept for backwards compatibility)
//       else if (msg.type === "log_update") {
//         setProgress(msg.progress || 0);
//         setLogs((prev) => [...prev, msg.data].slice(-500));
//       }

//       // NEW: batched update — backend sends 50 rows at once
//       else if (msg.type === "log_batch") {
//         setProgress(msg.progress || 0);
//         setLogs((prev) => [...prev, ...msg.data].slice(-500));
//       }

//       else if (msg.type === "final_verdict") {
//         setVerdict(msg.data);
//         setScanning(false);
//         setProgress(100);
//       }

//       else if (msg.type === "error") {
//         setError(msg.message);
//         setScanning(false);
//       }
//     };

//     ws.current.onerror = () => {
//       setError("WebSocket connection failed. Is the backend running?");
//       setConnected(false);
//       setScanning(false);
//     };

//     ws.current.onclose = () => {
//       setConnected(false);
//       setScanning(false);
//     };
//   }, [url]);

//   const stop = useCallback(() => {
//     if (ws.current) ws.current.close();
//     setScanning(false);
//   }, []);

//   return { logs, verdict, connected, progress, scanning, scanTotal, error, start, stop };
// }

// frontend/src/hooks/useWebSocket.jsx
import { useState, useRef, useCallback } from "react";

export function useWebSocket(url) {
  const [logs, setLogs]               = useState([]);
  const [verdict, setVerdict]         = useState(null);
  const [connected, setConnected]     = useState(false);
  const [progress, setProgress]       = useState(0);
  const [scanning, setScanning]       = useState(false);
  const [analysing, setAnalysing]     = useState(false); // cluster analysis phase
  const [error, setError]             = useState(null);
  const [scanTotal, setScanTotal]     = useState(0);

  const ws = useRef(null);

  const start = useCallback(() => {
    setLogs([]);
    setVerdict(null);
    setProgress(0);
    setError(null);
    setScanning(true);
    setAnalysing(false);

    ws.current = new WebSocket(url);

    ws.current.onopen = () => {
      setConnected(true);
      console.log("✅ WebSocket connected");
    };

    ws.current.onmessage = (e) => {
      const msg = JSON.parse(e.data);

      if (msg.type === "scan_start") {
        setScanTotal(msg.total);
      }

      else if (msg.type === "log_update") {
        // legacy single-row (backwards compat)
        setProgress(msg.progress || 0);
        setLogs((prev) => [...prev, msg.data].slice(-500));
      }

      else if (msg.type === "log_batch") {
        setProgress(msg.progress || 0);
        setLogs((prev) => [...prev, ...msg.data].slice(-500));
      }

      else if (msg.type === "analysis_start") {
        // rows done, now computing clusters — show spinner
        setScanning(false);
        setAnalysing(true);
        setProgress(100);
      }

      else if (msg.type === "final_verdict") {
        setVerdict(msg.data);
        setScanning(false);
        setAnalysing(false);
        setProgress(100);
      }

      else if (msg.type === "error") {
        setError(msg.message);
        setScanning(false);
        setAnalysing(false);
      }
    };

    ws.current.onerror = () => {
      setError("WebSocket connection failed. Is the backend running?");
      setConnected(false);
      setScanning(false);
      setAnalysing(false);
    };

    ws.current.onclose = () => {
      setConnected(false);
      setScanning(false);
      setAnalysing(false);
    };
  }, [url]);

  const stop = useCallback(() => {
    if (ws.current) ws.current.close();
    setScanning(false);
    setAnalysing(false);
  }, []);

  return {
    logs, verdict, connected, progress,
    scanning, analysing, scanTotal, error,
    start, stop,
  };
}