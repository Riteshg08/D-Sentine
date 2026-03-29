

// frontend/src/App.jsx
function HeatPanel({ logs, scanning }) {
  const canvasRef  = useRef(null);
  const wrapperRef = useRef(null);
  const [wrapW, setWrapW] = useState(900);

  const LW     = 64;   // node label column width
  const ROW_H  = 20;   // row height
  const ROW_G  = 2;    // gap between rows
  const HEADER = 30;   // top header height
  const FOOTER = 28;   // bottom legend height
  const CELL_W = 14;   // each time-bucket column width
  const PAD    = 6;

  useEffect(() => {
    const obs = new ResizeObserver(entries => {
      const w = entries[0].contentRect.width;
      if (w > 0) setWrapW(Math.floor(w));
    });
    if (wrapperRef.current) obs.observe(wrapperRef.current);
    return () => obs.disconnect();
  }, []);

  const nodeTimeline = {};
  let minSec = Infinity;

  logs.forEach(l => {
    const sec = Math.floor(new Date(l.timestamp).getTime() / 1000);
    if (sec < minSec) minSec = sec;
  });

  if (!isFinite(minSec)) minSec = 0;

  logs.forEach(l => {
    const bucket = Math.floor(new Date(l.timestamp).getTime() / 1000) - minSec;
    if (!nodeTimeline[l.node_id]) nodeTimeline[l.node_id] = {};
    const prev = nodeTimeline[l.node_id][bucket];
    const rank = s => s === "anomaly" ? 2 : s === "suspicious" ? 1 : 0;
    if (prev === undefined || rank(l.status) > rank(prev)) {
      nodeTimeline[l.node_id][bucket] = l.status;
    }
  });

  const nodeIds = Object.keys(nodeTimeline)
    .filter(id => Object.values(nodeTimeline[id]).some(s => s !== "normal"))
    .sort((a, b) => {
      const score = id => Object.values(nodeTimeline[id])
        .reduce((acc, s) => acc + (s === "anomaly" ? 2 : s === "suspicious" ? 1 : 0), 0);
      return score(b) - score(a);
    });

  const allBuckets = logs.length > 0
    ? Math.max(...logs.map(l => Math.floor(new Date(l.timestamp).getTime() / 1000) - minSec)) + 1
    : 0;

  const cH = HEADER + nodeIds.length * (ROW_H + ROW_G) + FOOTER;
  const cW  = Math.max(wrapW, LW + PAD + allBuckets * CELL_W + PAD);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || nodeIds.length === 0) return;

    canvas.width  = cW;
    canvas.height = cH;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#040a04";
    ctx.fillRect(0, 0, cW, cH);

    ctx.fillStyle = "#060f06";
    ctx.fillRect(0, 0, cW, HEADER);
    ctx.strokeStyle = "#1a3a1a"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, HEADER); ctx.lineTo(cW, HEADER); ctx.stroke();
    ctx.fillStyle = "#2a7a3a"; ctx.font = "bold 9px monospace";
    ctx.fillText("NODE", PAD, HEADER - 9);
    ctx.fillText("TIME \u2192  (1 col = 1s per node)", LW + PAD * 2, HEADER - 9);

    for (let b = 0; b < allBuckets; b += 10) {
      const tx = LW + PAD + b * CELL_W;
      ctx.fillStyle = "#1a4a1a";
      ctx.fillRect(tx, HEADER - 5, 1, 5);
      ctx.fillStyle = "#2a6a3a"; ctx.font = "7px monospace";
      ctx.fillText(b + "s", tx + 1, HEADER - 1);
    }

    nodeIds.forEach((nid, ri) => {
      const y = HEADER + ri * (ROW_H + ROW_G);
      const timeline = nodeTimeline[nid] || {};
      const hasAnomaly    = Object.values(timeline).some(s => s === "anomaly");
      const hasSuspicious = Object.values(timeline).some(s => s === "suspicious");

      ctx.fillStyle = ri % 2 === 0 ? "rgba(0,30,8,0.0)" : "rgba(0,45,12,0.3)";
      ctx.fillRect(0, y, cW, ROW_H);

      ctx.fillStyle = "rgba(0,60,16,0.6)";
      ctx.fillRect(0, y, LW, ROW_H);
      ctx.fillStyle = hasAnomaly ? "#ff6644" : hasSuspicious ? "#ffcc44" : "#2a8a3a";
      ctx.font = "bold 9px monospace";
      ctx.fillText(String(nid).padStart(4, " "), PAD, y + ROW_H - 6);

      ctx.strokeStyle = "#1a4a1a"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(LW, y); ctx.lineTo(LW, y + ROW_H); ctx.stroke();

      for (let b = 0; b < allBuckets; b++) {
        const status = timeline[b];
        if (!status || status === "normal") continue;
        const cx  = LW + PAD + b * CELL_W;
        const col = status === "anomaly" ? "#ff3300" : "#ffaa00";
        ctx.fillStyle = col + (status === "anomaly" ? "ee" : "cc");
        ctx.fillRect(cx + 1, y + 2, CELL_W - 2, ROW_H - 4);
        if (status === "anomaly") {
          ctx.shadowColor = "#ff3300"; ctx.shadowBlur = 5;
          ctx.fillStyle = "#ff330044";
          ctx.fillRect(cx + 1, y + 2, CELL_W - 2, ROW_H - 4);
          ctx.shadowBlur = 0;
        }
      }

      if (hasAnomaly) {
        ctx.fillStyle = "rgba(255,40,0,0.03)";
        ctx.fillRect(LW, y, cW - LW, ROW_H);
      }
    });

    if (scanning && allBuckets > 0) {
      const nx = LW + PAD + (allBuckets - 1) * CELL_W + CELL_W / 2;
      ctx.strokeStyle = "rgba(74,255,136,0.6)"; ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(nx, HEADER); ctx.lineTo(nx, cH - FOOTER); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#4aff88"; ctx.font = "7px monospace";
      ctx.fillText("NOW", nx + 2, HEADER + 8);
    }

    ctx.fillStyle = "#060f06";
    ctx.fillRect(0, cH - FOOTER, cW, FOOTER);
    ctx.strokeStyle = "#1a3a1a"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, cH - FOOTER); ctx.lineTo(cW, cH - FOOTER); ctx.stroke();
    const fy = cH - FOOTER + 10;
    [["#ff3300", "Anomaly"], ["#ffaa00", "Suspicious"]].forEach(([c, l], i) => {
      const lx = PAD + i * 120;
      ctx.fillStyle = c + "ee"; ctx.fillRect(lx, fy - 7, 10, 10);
      ctx.fillStyle = "#4a9a5a"; ctx.font = "8px monospace";
      ctx.fillText(l, lx + 14, fy + 1);
    });
    ctx.fillStyle = "#1a5a2a"; ctx.font = "8px monospace";
    ctx.fillText(
      nodeIds.length + " FLAGGED NODES  \u00b7  " + allBuckets + "s ELAPSED  \u00b7  " + logs.length + " EVENTS",
      cW - 340, fy + 1
    );
  }, [logs, wrapW, scanning]);

  useEffect(() => {
    if (!scanning || !wrapperRef.current || allBuckets === 0) return;
    const el = wrapperRef.current;
    el.scrollLeft = el.scrollWidth;
  }, [logs.length, scanning]);

  if (nodeIds.length === 0) return (
    <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"#040a04",gap:8}}>
      <div style={{fontFamily:"monospace",fontSize:9,color:"#1a4a1a",letterSpacing:2}}>START SCAN TO SEE LIVE THREAT HEATMAP</div>
      <div style={{fontFamily:"monospace",fontSize:8,color:"#0d300d",letterSpacing:1}}>Y = NODES  \u00b7  X = TIME (1s BUCKETS)  \u00b7  SCROLLS LIVE</div>
    </div>
  );

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",background:"#040a04",overflow:"hidden"}}>
      <div style={{padding:"6px 14px",borderBottom:"1px solid #1a3a1a",fontSize:9,color:"#4aff88",letterSpacing:3,flexShrink:0,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span>\u25a6 LIVE THREAT HEATMAP \u2014 NODES \u00d7 TIME</span>
        <span style={{color:"#2a6a3a",fontSize:9}}>
          {nodeIds.length} FLAGGED  \u00b7  {allBuckets}s
          {scanning && <span style={{color:"#4aff88",marginLeft:8,animation:"blink 1s infinite"}}>\u25cf LIVE</span>}
        </span>
      </div>
      <div ref={wrapperRef} style={{flex:1,overflow:"auto",width:"100%"}}>
        <canvas ref={canvasRef} style={{display:"block"}} />
      </div>
    </div>
  );
}

/* ══ VERDICT ══ */







































































































import { useState, useEffect, useRef, useCallback } from "react";
import { useWebSocket } from "./hooks/useWebSocket";

const WS_URL   = "ws://localhost:8000/ws/stream";
const REST_URL = "http://localhost:8000";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath();
}

/* ── Clock ── */
function Clock() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const id = setInterval(()=>setT(new Date()),1000); return ()=>clearInterval(id); },[]);
  const p = n => String(n).padStart(2,"0");
  const M = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  return <span style={{fontFamily:"monospace",fontSize:11,color:"#4aff88",letterSpacing:1}}>{M[t.getMonth()]}/{String(t.getDate()).padStart(2,"0")}/{t.getFullYear()} {p(t.getHours())}:{p(t.getMinutes())}:{p(t.getSeconds())} UTC</span>;
}

/* ── Ticker ── */
function Ticker({ logs, scanning, analysing, verdict }) {
  const anomalies  = logs.filter(l=>l.status==="anomaly");
  const suspicious = logs.filter(l=>l.status==="suspicious");
  const msgs = [];
  if (scanning)  msgs.push("● LIVE SCAN IN PROGRESS — ANALYZING NODE BEHAVIOR PATTERNS");
  if (analysing) msgs.push("⚙ RUNNING CLUSTER ANALYSIS — COMPUTING THREAT VECTORS...");
  if (anomalies.length>0)  msgs.push(`⚠ ${anomalies.length} ANOMALIES DETECTED — NODES: ${[...new Set(anomalies.map(l=>l.node_id))].slice(0,5).join(", ")}`);
  if (suspicious.length>0) msgs.push(`▲ ${suspicious.length} SUSPICIOUS EVENTS FLAGGED`);
  if (verdict) msgs.push(`THREAT ASSESSMENT: ${verdict.attack_summary.replace(/_/g," ")} — THREAT LEVEL ${(verdict.threat_level*100).toFixed(1)}%`);
  if (msgs.length===0) msgs.push("D-SENTINE CYBER THREAT DETECTION SYSTEM — READY","CLICK LOAD NODES THEN START SCAN TO BEGIN ANALYSIS");
  const text = msgs.join("  ✦  ");
  const alert = anomalies.length>0;
  return (
    <div style={{background:"#000",borderTop:"1px solid #1a3a1a",height:32,display:"flex",alignItems:"center",overflow:"hidden",flexShrink:0}}>
      <div style={{background:alert?"#ff2244":"#00ff55",color:"#000",fontFamily:"monospace",fontSize:10,fontWeight:700,padding:"0 10px",height:32,display:"flex",alignItems:"center",letterSpacing:2,flexShrink:0}}>
        {alert?"⚠ ALERT":"● LIVE"}
      </div>
      <div style={{overflow:"hidden",flex:1}}>
        <div style={{fontFamily:"monospace",fontSize:11,color:"#4aff88",whiteSpace:"nowrap",letterSpacing:1,animation:"ticker 30s linear infinite",paddingLeft:"100%",display:"inline-block"}}>{text}</div>
      </div>
    </div>
  );
}

/* ══ CITY MAP ══ */
function CityMap({ nodes, logs, scanning }) {
  const containerRef = useRef(null);
  const bgRef   = useRef(null);
  const nodeRef = useRef(null);
  const sweepRef= useRef(null);
  const rafRef  = useRef(null);
  const [size, setSize] = useState({w:800,h:520});
  const [zoom, setZoom] = useState(1);
  const [pan,  setPan]  = useState({x:0,y:0});
  const centeredPan = (z, w, h) => ({ x:(1-z)*w/2, y:(1-z)*h/2 });
  const dragging = useRef(false);
  const lastPos  = useRef({x:0,y:0});
  const zoomRef  = useRef(1);
  const panRef   = useRef({x:0,y:0});

  const {w:W,h:H}=size;

  useEffect(()=>{
    if(zoomRef.current===1) setPan(centeredPan(1,W,H));
  },[W,H]);
  useEffect(()=>{ zoomRef.current=zoom; },[zoom]);
  useEffect(()=>{ panRef.current=pan;   },[pan]);

  useEffect(()=>{
    const obs = new ResizeObserver(e=>{
      const {width,height}=e[0].contentRect;
      setSize({w:Math.floor(width),h:Math.floor(height)});
    });
    if(containerRef.current) obs.observe(containerRef.current);
    return ()=>obs.disconnect();
  },[]);
  const statusMap={}, countMap={};
  logs.forEach(l=>{ statusMap[l.node_id]=l.status; countMap[l.node_id]=(countMap[l.node_id]||0)+1; });

  const drawCity = useCallback(()=>{
    const canvas=bgRef.current; if(!canvas||W<10) return;
    const ctx=canvas.getContext("2d");
    ctx.clearRect(0,0,W,H);
    const z=zoomRef.current, px=panRef.current.x, py=panRef.current.y;
    ctx.save(); ctx.translate(px,py); ctx.scale(z,z);
    ctx.fillStyle="#080f08"; ctx.fillRect(-px/z-200,-py/z-200,W/z+400,H/z+400);
    ctx.strokeStyle="rgba(0,80,20,0.18)"; ctx.lineWidth=1/z;
    for(let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
    for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    const districts=[
      {x:0.05,y:0.08,w:0.18,h:0.22,name:"NORTH DISTRICT"},{x:0.26,y:0.05,w:0.22,h:0.28,name:"CENTRAL HUB"},
      {x:0.52,y:0.06,w:0.20,h:0.25,name:"EAST GRID"},{x:0.75,y:0.08,w:0.22,h:0.20,name:"OUTER EAST"},
      {x:0.04,y:0.38,w:0.20,h:0.28,name:"WEST SECTOR"},{x:0.28,y:0.36,w:0.24,h:0.30,name:"DOWNTOWN"},
      {x:0.56,y:0.35,w:0.20,h:0.28,name:"INDUSTRIAL ZONE"},{x:0.79,y:0.34,w:0.18,h:0.26,name:"PORT AREA"},
      {x:0.06,y:0.70,w:0.18,h:0.24,name:"SOUTH WEST"},{x:0.30,y:0.70,w:0.22,h:0.24,name:"SOUTH CENTRAL"},
      {x:0.56,y:0.68,w:0.20,h:0.26,name:"SOUTH EAST"},{x:0.79,y:0.66,w:0.18,h:0.28,name:"COASTAL ZONE"},
    ];
    districts.forEach(({x,y,w,h,name})=>{
      const pw=w*W,ph=h*H,px2=x*W,py2=y*H;
      ctx.fillStyle="rgba(0,40,10,0.55)"; rr(ctx,px2,py2,pw,ph,3); ctx.fill();
      ctx.strokeStyle="rgba(0,100,30,0.35)"; ctx.lineWidth=1/z; rr(ctx,px2,py2,pw,ph,3); ctx.stroke();
      ctx.fillStyle="rgba(0,120,40,0.3)"; ctx.font=`bold ${Math.max(7,Math.floor(10/z))}px monospace`;
      ctx.fillText(name,px2+6,py2+14);
    });
    [[0,0.33,1,0.33],[0,0.66,1,0.66],[0.25,0,0.25,1],[0.52,0,0.52,1],[0.77,0,0.77,1]].forEach(([x1,y1,x2,y2])=>{
      ctx.strokeStyle="rgba(0,60,15,0.4)"; ctx.lineWidth=8/z;
      ctx.beginPath();ctx.moveTo(x1*W,y1*H);ctx.lineTo(x2*W,y2*H);ctx.stroke();
      ctx.strokeStyle="rgba(0,80,20,0.25)"; ctx.lineWidth=4/z;
      ctx.beginPath();ctx.moveTo(x1*W,y1*H);ctx.lineTo(x2*W,y2*H);ctx.stroke();
    });
    ctx.fillStyle="rgba(0,150,50,0.3)"; ctx.font="9px monospace";
    ctx.fillText("28°42'N 77°12'E",8,H-8); ctx.fillText("28°44'N 77°15'E",W-115,H-8);
    ctx.restore();
  },[W,H]);

  const drawNodes = useCallback(()=>{
    const canvas=nodeRef.current; if(!canvas||W<10) return;
    const ctx=canvas.getContext("2d");
    ctx.clearRect(0,0,W,H);
    const z=zoomRef.current, px=panRef.current.x, py=panRef.current.y;
    ctx.save(); ctx.translate(px,py); ctx.scale(z,z);
    const baseR=Math.max(3,Math.min(8,5/z));
    Object.entries(nodes).forEach(([id,info])=>{
      const nx=(parseFloat(info.x_coord)/100)*W;
      const ny=(parseFloat(info.y_coord)/100)*H;
      const status=statusMap[id]||"normal";
      const count=countMap[id]||0;
      const color=status==="anomaly"?"#ff4400":status==="suspicious"?"#ffaa00":"#00ee55";
      const r=baseR+Math.min(Math.sqrt(count)*0.4,baseR);
      if(status!=="normal"){
        [r+6/z,r+3/z].forEach((pr,i)=>{
          ctx.beginPath(); ctx.arc(nx,ny,pr,0,Math.PI*2);
          ctx.fillStyle=color+(i===0?"22":"44"); ctx.fill();
        });
      }
      ctx.shadowColor=color; ctx.shadowBlur=status!=="normal"?10:4;
      ctx.beginPath(); ctx.arc(nx,ny,r,0,Math.PI*2);
      ctx.fillStyle=color+(status==="normal"?"88":"ee"); ctx.fill();
      ctx.strokeStyle="rgba(0,0,0,0.4)"; ctx.lineWidth=1/z; ctx.stroke();
      ctx.shadowBlur=0;
      if(z>2){
        ctx.fillStyle=status==="anomaly"?"#ff8866":status==="suspicious"?"#ffcc66":"rgba(0,200,80,0.7)";
        ctx.font=`${Math.max(6,Math.round(9/z))}px monospace`; ctx.textAlign="center";
        ctx.fillText(id,nx,ny+r+8/z); ctx.textAlign="left";
      }
    });
    ctx.restore();
  },[nodes,logs,W,H]);

  const startSweep=useCallback(()=>{
    let t0=null;
    const tick=ts=>{
      if(!t0) t0=ts;
      const x=((ts-t0)%4000)/4000*W;
      const c=sweepRef.current; if(!c) return;
      const ctx=c.getContext("2d"); ctx.clearRect(0,0,W,H);
      const g=ctx.createLinearGradient(x-100,0,x+10,0);
      g.addColorStop(0,"rgba(0,255,80,0)"); g.addColorStop(0.7,"rgba(0,255,80,0.04)"); g.addColorStop(1,"rgba(0,255,80,0.18)");
      ctx.fillStyle=g; ctx.fillRect(x-100,0,112,H);
      ctx.strokeStyle="rgba(0,255,80,0.35)"; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke();
      rafRef.current=requestAnimationFrame(tick);
    };
    rafRef.current=requestAnimationFrame(tick);
  },[W,H]);

  const stopSweep=useCallback(()=>{
    if(rafRef.current){cancelAnimationFrame(rafRef.current);rafRef.current=null;}
    const c=sweepRef.current; if(c) c.getContext("2d").clearRect(0,0,W,H);
  },[W,H]);

  useEffect(()=>{drawCity();},[drawCity,zoom,pan]);
  useEffect(()=>{drawNodes();},[drawNodes,zoom,pan]);
  useEffect(()=>{ if(scanning) startSweep(); else stopSweep(); return stopSweep; },[scanning]);

  const applyZoom=useCallback((factor,cx,cy)=>{
    setZoom(z=>{
      const next=Math.min(Math.max(z*factor,0.4),10);
      setPan(p=>{
        const nx=cx-(cx-p.x)*(next/z);
        const ny=cy-(cy-p.y)*(next/z);
        return {x:nx, y:ny};
      });
      return next;
    });
  },[]);

  const onWheel=useCallback(e=>{
    e.preventDefault();
    const rect=containerRef.current.getBoundingClientRect();
    applyZoom(e.deltaY<0?1.15:1/1.15,e.clientX-rect.left,e.clientY-rect.top);
  },[applyZoom]);

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",gap:6,padding:"5px 12px",borderBottom:"1px solid #1a3a1a",background:"#040a04",flexShrink:0}}>
        <span style={{fontSize:9,color:"#2a6a3a",letterSpacing:2,marginRight:4}}>MAP</span>
        {[
          {label:"+ ZOOM IN", act:()=>applyZoom(1.3,W/2,H/2)},
          {label:"− ZOOM OUT",act:()=>applyZoom(1/1.3,W/2,H/2)},
          {label:"⊡ RESET",   act:()=>{setZoom(1);setPan(centeredPan(1,W,H));}},
        ].map(({label,act})=>(
          <button key={label} onClick={act} style={{background:"transparent",border:"1px solid #1a4a1a",color:"#2a8a3a",padding:"2px 8px",fontSize:9,letterSpacing:1,cursor:"pointer",fontFamily:"monospace"}}
            onMouseOver={e=>e.target.style.color="#4aff88"} onMouseOut={e=>e.target.style.color="#2a8a3a"}>{label}</button>
        ))}
        <span style={{marginLeft:"auto",fontSize:9,color:"#1a6a2a",letterSpacing:1}}>ZOOM {zoom.toFixed(1)}×  ·  SCROLL TO ZOOM  ·  DRAG TO PAN</span>
      </div>
      <div ref={containerRef} onWheel={onWheel}
        onMouseDown={e=>{dragging.current=true;lastPos.current={x:e.clientX,y:e.clientY};}}
        onMouseMove={e=>{if(!dragging.current)return;setPan(p=>({x:p.x+e.clientX-lastPos.current.x,y:p.y+e.clientY-lastPos.current.y}));lastPos.current={x:e.clientX,y:e.clientY};}}
        onMouseUp={()=>{dragging.current=false;}} onMouseLeave={()=>{dragging.current=false;}}
        style={{flex:1,position:"relative",overflow:"hidden",cursor:"grab"}}>
        <canvas ref={bgRef}    width={W} height={H} style={{position:"absolute",inset:0,width:"100%",height:"100%"}}/>
        <canvas ref={nodeRef}  width={W} height={H} style={{position:"absolute",inset:0,width:"100%",height:"100%"}}/>
        <canvas ref={sweepRef} width={W} height={H} style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}}/>
        {Object.keys(nodes).length===0&&(
          <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"rgba(4,10,4,0.7)"}}>
            <div style={{fontFamily:"monospace",fontSize:11,color:"rgba(0,180,60,0.4)",letterSpacing:4,marginBottom:8}}>NO NODE DATA</div>
            <div style={{fontFamily:"monospace",fontSize:9,color:"rgba(0,100,30,0.4)",letterSpacing:3}}>CLICK LOAD NODES TO INITIALIZE MAP</div>
          </div>
        )}
        {scanning&&(
          <div style={{position:"absolute",top:10,right:10,display:"flex",alignItems:"center",gap:6,background:"rgba(0,0,0,0.75)",border:"1px solid #1a4a1a",padding:"5px 12px"}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:"#00ff55",boxShadow:"0 0 8px #00ff55"}}/>
            <span style={{fontFamily:"monospace",fontSize:10,color:"#00ff55",letterSpacing:2}}>SCANNING</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ══ HEATMAP ══ */

/* ══ VERDICT ══ */
function VerdictPanel({ verdict, analysing }) {
  if (analysing) return (
    <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"#040a04",gap:16}}>
      <div style={{width:40,height:40,border:"2px solid #1a4a1a",borderTop:"2px solid #4aff88",borderRadius:"50%",animation:"spin 1s linear infinite"}}/>
      <div style={{fontFamily:"monospace",fontSize:10,color:"#4aff88",letterSpacing:3,animation:"blink 1.2s infinite"}}>RUNNING CLUSTER ANALYSIS...</div>
      <div style={{fontFamily:"monospace",fontSize:9,color:"#2a6a3a",letterSpacing:2}}>COMPUTING THREAT VECTORS · DBSCAN · TEMPORAL ANALYSIS</div>
    </div>
  );

  if (!verdict) return (
    <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",background:"#040a04"}}>
      <span style={{fontFamily:"monospace",fontSize:10,color:"#1a4a1a",letterSpacing:3}}>RUN A SCAN TO SEE VERDICT</span>
    </div>
  );

  const threatPct = (verdict.threat_level * 100).toFixed(1);
  const threatColor = verdict.threat_level > 0.7 ? "#ff3300" : verdict.threat_level > 0.4 ? "#ffaa00" : "#4aff88";

  return (
    <div style={{flex:1,overflow:"auto",background:"#040a04",padding:20}}>
      {/* header */}
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20,paddingBottom:12,borderBottom:"1px solid #1a3a1a"}}>
        <div style={{width:8,height:8,borderRadius:"50%",background:"#ff3300",boxShadow:"0 0 10px #ff3300",animation:"blink 1s infinite"}}/>
        <span style={{fontFamily:"monospace",fontSize:11,color:"#ff4444",letterSpacing:3,fontWeight:700}}>THREAT ASSESSMENT COMPLETE</span>
      </div>

      {/* summary cards */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:20}}>
        {[
          {label:"ATTACK VECTOR", value:verdict.attack_summary.replace(/_/g," "), color:"#ffaa00"},
          {label:"THREAT LEVEL",  value:threatPct+"%",                             color:threatColor},
          {label:"CLUSTERS",      value:verdict.clusters.length,                   color:"#4aff88"},
        ].map(({label,value,color})=>(
          <div key={label} style={{background:"#060e06",border:"1px solid #1a4a1a",padding:"14px 16px",borderRadius:2}}>
            <div style={{fontSize:8,color:"#2a6a3a",letterSpacing:3,marginBottom:8}}>{label}</div>
            <div style={{fontSize:20,fontWeight:700,color,fontFamily:"monospace"}}>{value}</div>
          </div>
        ))}
      </div>

      {/* threat bar */}
      <div style={{marginBottom:20,background:"#060e06",border:"1px solid #1a4a1a",padding:"12px 16px"}}>
        <div style={{fontSize:8,color:"#2a6a3a",letterSpacing:3,marginBottom:8}}>THREAT INTENSITY</div>
        <div style={{background:"#0a180a",height:8,borderRadius:4,overflow:"hidden",border:"1px solid #1a4a1a"}}>
          <div style={{height:"100%",width:`${threatPct}%`,background:`linear-gradient(90deg, #1a8a3a, ${threatColor})`,transition:"width 1s",borderRadius:4}}/>
        </div>
        <div style={{marginTop:6,fontSize:9,color:threatColor,fontFamily:"monospace"}}>{threatPct}%</div>
      </div>

      {/* cluster table */}
      {verdict.clusters.length > 0 && (
        <div style={{background:"#060e06",border:"1px solid #1a4a1a",borderRadius:2,overflow:"hidden"}}>
          <div style={{padding:"10px 16px",borderBottom:"1px solid #1a3a1a",fontSize:9,color:"#4aff88",letterSpacing:3}}>
            CLUSTER ANALYSIS — {verdict.clusters.length} CLUSTER{verdict.clusters.length!==1?"S":""}
          </div>
          <table style={{width:"100%",borderCollapse:"collapse",fontFamily:"monospace",fontSize:10}}>
            <thead>
              <tr style={{background:"#0a180a"}}>
                {["CLUSTER","TYPE","NODES","COMPACTNESS","TEMPORAL","BEHAVIORAL"].map(h=>(
                  <th key={h} style={{padding:"8px 12px",textAlign:"left",fontSize:8,color:"#2a6a3a",letterSpacing:2,borderBottom:"1px solid #1a3a1a",fontWeight:400}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {verdict.clusters.map((c,i)=>{
                const typeColor = c.attack_type==="DISTRIBUTED_COORDINATED"?"#ff4444":c.attack_type==="LOCALIZED_COORDINATED"?"#ffaa00":"#4aff88";
                return (
                  <tr key={c.cluster_id} style={{borderBottom:"1px solid #0d200d",background:i%2===0?"transparent":"rgba(0,40,10,0.2)"}}>
                    <td style={{padding:"8px 12px",color:"#4aff88"}}>#{c.cluster_id}</td>
                    <td style={{padding:"8px 12px",color:typeColor,fontSize:9}}>{c.attack_type.replace(/_/g," ")}</td>
                    <td style={{padding:"8px 12px",color:"#2a8a3a"}}>{c.members.length}</td>
                    <td style={{padding:"8px 12px",color:"#aaa"}}>{c.R_k}</td>
                    <td style={{padding:"8px 12px",color:"#aaa"}}>{c.T_k}</td>
                    <td style={{padding:"8px 12px",color:"#aaa"}}>{c.B_k}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ══ ASSET REGISTRY ══ */
function AssetRegistry({ nodes, scanned }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const entries = Object.entries(nodes).map(([id, info]) => {
    const raw = info.node_uuid || String(info.node_id || id);
    let decoded = raw;
    try {
      const cleaned = raw.replace(/-/g,"");
      const padded = cleaned + "==".slice(0,(4 - cleaned.length % 4) % 4);
      const attempt = atob(padded);
      if(attempt.length > 0 && /^[\x20-\x7E]+$/.test(attempt)) decoded = attempt;
    } catch(_) {}
    const ua = info.user_agent || info.node_type || "UNKNOWN";
    const infected = info.is_infected === true || info.is_infected === "true" || info.is_infected === 1;
    const region = info.region || "NEXUS";
    return { id, raw, decoded, ua, infected, region, x: info.x_coord, y: info.y_coord };
  });

  const filtered = entries.filter(e => {
    if(scanned && filter==="infected" && !e.infected) return false;
    if(scanned && filter==="clean" && e.infected) return false;
    const q = search.toLowerCase();
    return !q || String(e.id).includes(q) || e.raw.toLowerCase().includes(q) || e.ua.toLowerCase().includes(q);
  });

  const infectedCount = entries.filter(e=>e.infected).length;

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",background:"#040a04",overflow:"hidden"}}>
      <div style={{padding:"8px 16px",borderBottom:"1px solid #1a3a1a",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:6,height:6,borderRadius:"50%",background:"#4aff88",animation:"blink 2s infinite"}}/>
          <span style={{fontFamily:"monospace",fontSize:10,color:"#4aff88",letterSpacing:3}}>ASSET REGISTRY — SERIAL DECODE</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          {scanned ? (<>
            <span style={{fontFamily:"monospace",fontSize:9,color:"#ff4444",letterSpacing:2}}>⚠ {infectedCount} COMPROMISED</span>
            <span style={{fontFamily:"monospace",fontSize:9,color:"#2a6a3a",letterSpacing:2}}>{entries.length - infectedCount} CLEAN</span>
          </>) : (
            <span style={{fontFamily:"monospace",fontSize:9,color:"#2a6a3a",letterSpacing:2}}>⬡ {entries.length} NODES REGISTERED — RUN SCAN TO ASSESS</span>
          )}
        </div>
      </div>

      <div style={{padding:"8px 16px",borderBottom:"1px solid #1a3a1a",flexShrink:0,display:"flex",gap:10,alignItems:"center"}}>
        <input value={search} onChange={e=>setSearch(e.target.value)}
          placeholder="SEARCH NODE / SERIAL / AGENT..."
          style={{flex:1,background:"#060e06",border:"1px solid #1a4a1a",color:"#4aff88",fontFamily:"monospace",fontSize:9,letterSpacing:1,padding:"5px 10px",outline:"none"}}/>
        {scanned && ["all","infected","clean"].map(f=>(
          <button key={f} onClick={()=>setFilter(f)}
            style={{background:filter===f?"rgba(0,100,30,0.3)":"transparent",border:`1px solid ${filter===f?"#2a8a3a":"#1a4a1a"}`,color:filter===f?"#4aff88":"#2a6a3a",fontFamily:"monospace",fontSize:9,letterSpacing:2,padding:"5px 12px",cursor:"pointer",textTransform:"uppercase"}}>
            {f}
          </button>
        ))}
        <span style={{fontFamily:"monospace",fontSize:9,color:"#2a6a3a",letterSpacing:1,minWidth:60}}>{filtered.length} NODES</span>
      </div>

      {entries.length === 0 ? (
        <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <span style={{fontFamily:"monospace",fontSize:9,color:"#1a4a1a",letterSpacing:2}}>LOAD NODES TO VIEW REGISTRY</span>
        </div>
      ) : (
        <div style={{flex:1,overflow:"auto"}}>
          <div style={{display:"grid",gridTemplateColumns:"70px 1fr 1fr 90px 90px 110px",padding:"6px 0",background:"#040e04",borderBottom:"1px solid #1a3a1a",position:"sticky",top:0,zIndex:10}}>
            {["NODE ID","RAW SERIAL","DECODED SERIAL","REGION","COORDS","STATUS"].map(h=>(
              <div key={h} style={{padding:"0 12px",fontFamily:"monospace",fontSize:8,color:"#1a6a2a",letterSpacing:2}}>{h}</div>
            ))}
          </div>
          {filtered.map((e,i)=>(
            <div key={e.id} style={{display:"grid",gridTemplateColumns:"70px 1fr 1fr 90px 90px 110px",borderBottom:"1px solid rgba(0,40,10,0.4)",background:i%2===0?"transparent":"rgba(0,20,5,0.3)",transition:"background 0.1s"}}
              onMouseOver={ev=>ev.currentTarget.style.background="rgba(0,60,15,0.4)"}
              onMouseOut={ev=>ev.currentTarget.style.background=i%2===0?"transparent":"rgba(0,20,5,0.3)"}>
              <div style={{padding:"6px 12px",fontFamily:"monospace",fontSize:10,color:"#4aff88",fontWeight:700}}>{e.id}</div>
              <div style={{padding:"6px 12px",fontFamily:"monospace",fontSize:8,color:"#1a6a3a",wordBreak:"break-all",lineHeight:1.4}}>{e.raw}</div>
              <div style={{padding:"6px 12px",fontFamily:"monospace",fontSize:8,color:e.decoded!==e.raw?"#ffcc44":"#1a5a2a",wordBreak:"break-all",lineHeight:1.4}}>
                {e.decoded !== e.raw ? `⟨ ${e.decoded} ⟩` : <span style={{color:"#1a4a1a"}}>— OPAQUE —</span>}
              </div>
              <div style={{padding:"6px 12px",fontFamily:"monospace",fontSize:9,color:"#2a7a3a"}}>{e.region}</div>
              <div style={{padding:"6px 12px",fontFamily:"monospace",fontSize:8,color:"#1a5a2a"}}>{e.x?.toFixed(1)},{e.y?.toFixed(1)}</div>
              <div style={{padding:"6px 12px",display:"flex",alignItems:"center"}}>
                {!scanned
                  ? <span style={{fontFamily:"monospace",fontSize:8,color:"#1a5a2a",letterSpacing:1}}>— PENDING —</span>
                  : e.infected
                    ? <span style={{fontFamily:"monospace",fontSize:8,color:"#ff4444",letterSpacing:1,border:"1px solid rgba(255,40,40,0.3)",padding:"2px 6px",background:"rgba(255,30,30,0.08)"}}>⚠ COMPROMISED</span>
                    : <span style={{fontFamily:"monospace",fontSize:8,color:"#00cc44",letterSpacing:1,border:"1px solid rgba(0,180,60,0.3)",padding:"2px 6px",background:"rgba(0,180,60,0.06)"}}>✓ CLEAN</span>
                }
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ══ CONSOLE OVERLAY ══ */
function ConsoleOverlay({ logs, onClose }) {
  const tableRef = useRef(null);

  useEffect(()=>{
    if(tableRef.current) tableRef.current.scrollTop = tableRef.current.scrollHeight;
  },[logs]);

  const recent = logs.slice(-200);
  const getColor = s => s==="anomaly"?"#ff6655":s==="suspicious"?"#ffcc44":"#2a8a3a";
  const getLabel = s => s==="anomaly"?"✕ ANOMALY":s==="suspicious"?"⚠ SUSPICIOUS":"✓ NORMAL";

  return (
    <div style={{position:"fixed",inset:0,zIndex:1000,background:"rgba(0,0,0,0.75)",display:"flex",alignItems:"center",justifyContent:"center"}}
      onClick={e=>{ if(e.target===e.currentTarget) onClose(); }}>
      <div style={{width:"80%",maxWidth:960,height:"70vh",background:"#020a02",border:"1px solid #2a6a2a",borderRadius:4,display:"flex",flexDirection:"column",boxShadow:"0 0 40px rgba(0,200,80,0.15)"}}>
        {/* header */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 18px",borderBottom:"1px solid #1a3a1a",background:"#040e04",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:"#4aff88",boxShadow:"0 0 6px #4aff88",animation:"blink 2s infinite"}}/>
            <span style={{fontFamily:"monospace",fontSize:11,color:"#4aff88",letterSpacing:3}}>◈ INVESTIGATION CONSOLE</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:16}}>
            <span style={{fontFamily:"monospace",fontSize:9,color:"#2a6a3a",letterSpacing:2}}>{logs.length} TOTAL EVENTS</span>
            <button onClick={onClose} style={{background:"transparent",border:"1px solid #2a4a2a",color:"#4a8a4a",fontFamily:"monospace",fontSize:10,padding:"3px 10px",cursor:"pointer",letterSpacing:2}}
              onMouseOver={e=>{e.target.style.color="#4aff88";e.target.style.borderColor="#4aff88";}}
              onMouseOut={e=>{e.target.style.color="#4a8a4a";e.target.style.borderColor="#2a4a2a";}}>✕ CLOSE</button>
          </div>
        </div>

        {/* stats row */}
        <div style={{display:"flex",gap:0,flexShrink:0,borderBottom:"1px solid #1a3a1a"}}>
          {[
            {label:"NORMAL",    value:logs.filter(l=>l.status==="normal").length,     color:"#00cc44"},
            {label:"SUSPICIOUS",value:logs.filter(l=>l.status==="suspicious").length, color:"#ffaa00"},
            {label:"ANOMALY",   value:logs.filter(l=>l.status==="anomaly").length,     color:"#ff3300"},
          ].map(({label,value,color})=>(
            <div key={label} style={{flex:1,padding:"8px 16px",borderRight:"1px solid #1a3a1a",background:"#040e04"}}>
              <div style={{fontSize:8,color:"#2a6a3a",letterSpacing:3}}>{label}</div>
              <div style={{fontSize:18,fontWeight:700,color,fontFamily:"monospace",marginTop:2}}>{value}</div>
            </div>
          ))}
        </div>

        {/* table header */}
        <div style={{display:"grid",gridTemplateColumns:"160px 80px 100px 90px 90px 1fr",gap:0,padding:"6px 0",background:"#040e04",borderBottom:"1px solid #1a3a1a",flexShrink:0}}>
          {["TIMESTAMP","NODE","STATUS","SCORE","Z-SCORE","EMA"].map(h=>(
            <div key={h} style={{padding:"0 14px",fontSize:8,color:"#1a6a2a",letterSpacing:2,fontFamily:"monospace"}}>{h}</div>
          ))}
        </div>

        {/* table body */}
        <div ref={tableRef} style={{flex:1,overflow:"auto"}}>
          {recent.length===0 && (
            <div style={{padding:24,fontFamily:"monospace",fontSize:9,color:"#1a4a1a",letterSpacing:2}}>_ AWAITING SCAN DATA...</div>
          )}
          {recent.map((log,i)=>{
            const color = getColor(log.status);
            return (
              <div key={i} style={{display:"grid",gridTemplateColumns:"160px 80px 100px 90px 90px 1fr",gap:0,padding:"4px 0",borderBottom:"1px solid rgba(0,40,10,0.5)",background:i%2===0?"transparent":"rgba(0,30,5,0.3)",
                transition:"background 0.1s"}}
                onMouseOver={e=>e.currentTarget.style.background="rgba(0,60,15,0.4)"}
                onMouseOut={e=>e.currentTarget.style.background=i%2===0?"transparent":"rgba(0,30,5,0.3)"}>
                <div style={{padding:"0 14px",fontFamily:"monospace",fontSize:10,color:"#1a5a2a"}}>{log.timestamp}</div>
                <div style={{padding:"0 14px",fontFamily:"monospace",fontSize:10,color:"#4aff88",fontWeight:700}}>{log.node_id}</div>
                <div style={{padding:"0 14px",fontFamily:"monospace",fontSize:10,color}}>{getLabel(log.status)}</div>
                <div style={{padding:"0 14px",fontFamily:"monospace",fontSize:10,color:log.score>3?"#ff6655":log.score>2?"#ffcc44":"#4aff88"}}>{log.score?.toFixed(3)}</div>
                <div style={{padding:"0 14px",fontFamily:"monospace",fontSize:10,color:"#2a6a3a"}}>{log.z_score?.toFixed(3)}</div>
                <div style={{padding:"0 14px",fontFamily:"monospace",fontSize:10,color:"#1a5a2a"}}>{log.ema?.toFixed(1)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ══ MAIN APP ══ */
export default function App() {
  const [nodes, setNodes]       = useState({});
  const [showConsole, setConsole] = useState(false);
  const [activePanel, setPanel] = useState("map");

  const { logs, verdict, connected, progress, scanning, analysing, error, start, stop } =
    useWebSocket(WS_URL);

  useEffect(() => { if (verdict) setPanel("verdict"); }, [verdict]);

  const loadNodes = async () => {
    try {
      const res = await fetch(`${REST_URL}/nodes`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setNodes(await res.json());
    } catch(e) { console.error("loadNodes failed:", e); }
  };

  const anomalyCount    = logs.filter(l=>l.status==="anomaly").length;
  const suspiciousCount = logs.filter(l=>l.status==="suspicious").length;
  const normalCount     = logs.filter(l=>l.status==="normal").length;

  const styles = `
    *{box-sizing:border-box;margin:0;padding:0;}
    body{background:#080f08;overflow:hidden;}
    ::-webkit-scrollbar{width:4px;height:4px;}
    ::-webkit-scrollbar-track{background:#040a04;}
    ::-webkit-scrollbar-thumb{background:#1a4a1a;}
    @keyframes ticker{from{transform:translateX(0);}to{transform:translateX(-100%);}}
    @keyframes blink{0%,100%{opacity:1}50%{opacity:0.3}}
    @keyframes spin{to{transform:rotate(360deg)}}
    .nav-tab{padding:6px 20px;cursor:pointer;border:1px solid transparent;font-family:monospace;font-size:11px;letter-spacing:2px;color:#2a6a3a;transition:all 0.2s;background:transparent;}
    .nav-tab:hover{color:#4aff88;border-color:#1a4a1a;}
    .nav-tab.active{color:#4aff88;border:1px solid #2a8a3a;background:rgba(0,100,30,0.15);}
    .side-btn{display:flex;align-items:center;gap:10px;padding:10px 16px;cursor:pointer;font-family:monospace;font-size:11px;letter-spacing:2px;color:#2a8a3a;border:none;background:transparent;border-left:2px solid transparent;transition:all 0.15s;width:100%;text-align:left;}
    .side-btn:hover{color:#4aff88;border-left-color:#4aff88;background:rgba(0,100,30,0.1);}
    .side-btn.active{color:#4aff88;border-left-color:#4aff88;}
    .side-btn:disabled,.side-btn.disabled{opacity:0.3;cursor:not-allowed;}
  `;

  return (
    <>
      <style>{styles}</style>
      <div style={{height:"100vh",background:"#080f08",color:"#4aff88",display:"flex",flexDirection:"column",fontFamily:"monospace",overflow:"hidden"}}>

        {/* NAV */}
        <nav style={{background:"#040a04",borderBottom:"1px solid #1a3a1a",height:44,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 0 0 16px",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:8,height:8,borderRadius:"50%",background:"#4aff88",boxShadow:"0 0 8px #4aff88",animation:"blink 2s infinite"}}/>
            <span style={{fontSize:13,fontWeight:700,letterSpacing:3,color:"#4aff88"}}>D-SENTINE</span>
            <span style={{fontSize:9,color:"#1a6a2a",border:"1px solid #1a4a1a",padding:"1px 5px",letterSpacing:1}}>BETA</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:2}}>
            {[{id:"map",label:"THE MAP"},{id:"heatmap",label:"HEATMAP"},{id:"registry",label:"REGISTRY"},{id:"verdict",label:"VERDICT"}].map(({id,label})=>(
              <button key={id} className={`nav-tab${activePanel===id?" active":""}`} onClick={()=>setPanel(id)}>{label}</button>
            ))}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:16,paddingRight:16}}>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:connected?"#4aff88":"#444",boxShadow:connected?"0 0 6px #4aff88":"none"}}/>
              <span style={{fontSize:9,color:connected?"#4aff88":"#444",letterSpacing:2}}>{connected?"ONLINE":"OFFLINE"}</span>
            </div>
            <Clock/>
          </div>
        </nav>

        {/* MAIN */}
        <div style={{flex:1,display:"flex",overflow:"hidden"}}>

          {/* SIDEBAR */}
          <div style={{width:180,background:"rgba(4,10,4,0.95)",borderRight:"1px solid #1a3a1a",display:"flex",flexDirection:"column",flexShrink:0}}>
            <div style={{padding:"12px 16px",borderBottom:"1px solid #1a3a1a"}}>
              {logs.length>0?[
                {label:"TOTAL",      value:logs.length,     color:"#4aff88"},
                {label:"NORMAL",     value:normalCount,     color:"#00cc44"},
                {label:"SUSPICIOUS", value:suspiciousCount, color:"#ffaa00"},
                {label:"ANOMALIES",  value:anomalyCount,    color:"#ff3300"},
              ].map(({label,value,color})=>(
                <div key={label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
                  <span style={{fontSize:9,color:"#2a6a3a",letterSpacing:2}}>{label}</span>
                  <span style={{fontSize:16,fontWeight:700,color}}>{value}</span>
                </div>
              )):<span style={{fontSize:9,color:"#1a4a1a",letterSpacing:2}}>NO DATA</span>}
            </div>

            <div style={{padding:"8px 0",borderBottom:"1px solid #1a3a1a"}}>
              {[
                {icon:"◈",label:"NODES",  action:loadNodes},
                {icon:"▶",label:"SCAN",   action:start,               disabled:scanning||analysing},
                {icon:"■",label:"ABORT",  action:stop,                disabled:!scanning&&!analysing},
                {icon:"🕵",label:"CONSOLE",action:()=>setConsole(true),active:showConsole},
              ].map(({icon,label,action,disabled,active})=>(
                <button key={label} className={`side-btn${active?" active":""}${disabled?" disabled":""}`}
                  onClick={disabled?undefined:action} disabled={disabled}>
                  <span style={{fontSize:12}}>{icon}</span>
                  <span>{label}</span>
                  {label==="SCAN"&&scanning&&<span style={{marginLeft:"auto",fontSize:8,color:"#4aff88",animation:"blink 1s infinite"}}>●</span>}
                  {label==="SCAN"&&analysing&&<span style={{marginLeft:"auto",fontSize:8,color:"#ffaa00",animation:"blink 0.6s infinite"}}>⚙</span>}
                </button>
              ))}
            </div>

            {(scanning||analysing||progress>0)&&(
              <div style={{padding:"10px 16px",borderBottom:"1px solid #1a3a1a"}}>
                <div style={{fontSize:9,color:analysing?"#ffaa00":"#2a6a3a",letterSpacing:2,marginBottom:5}}>
                  {analysing?"ANALYSING CLUSTERS...":"SCAN PROGRESS"}
                </div>
                <div style={{background:"#0a180a",height:4,borderRadius:2,overflow:"hidden",border:"1px solid #1a4a1a"}}>
                  <div style={{height:"100%",width:`${progress}%`,background:analysing?"linear-gradient(90deg,#8a6a00,#ffaa00)":"linear-gradient(90deg,#1a8a3a,#4aff88)",transition:"width 0.3s"}}/>
                </div>
                <div style={{fontSize:10,color:analysing?"#ffaa00":"#4aff88",marginTop:4}}>{progress}%</div>
              </div>
            )}

            {error&&<div style={{padding:"8px 16px",fontSize:9,color:"#ff4444",letterSpacing:1}}>✕ {error}</div>}
            {Object.keys(nodes).length>0&&(
              <div style={{padding:"8px 16px",fontSize:9,color:"#2a6a3a",letterSpacing:2}}>{Object.keys(nodes).length} NODES LOADED</div>
            )}
            <div style={{flex:1}}/>
            <div style={{padding:"10px 16px",borderTop:"1px solid #1a3a1a",fontSize:8,color:"#1a4a1a",letterSpacing:2}}>D-SENTINE v2.0<br/>CLASSIFIED</div>
          </div>

          {/* CENTER */}
          <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
            {activePanel==="map"      && <CityMap nodes={nodes} logs={logs} scanning={scanning}/>}
            {activePanel==="heatmap"  && <HeatPanel logs={logs} scanning={scanning}/>}
            {activePanel==="registry" && <AssetRegistry nodes={nodes} scanned={logs.length > 0}/>}
            {activePanel==="verdict"  && <VerdictPanel verdict={verdict} analysing={analysing}/>}
          </div>

          {/* RIGHT LEGEND */}
          <div style={{width:120,background:"rgba(4,10,4,0.95)",borderLeft:"1px solid #1a3a1a",display:"flex",flexDirection:"column",padding:"12px 14px",flexShrink:0}}>
            <div style={{fontSize:8,color:"#1a6a2a",letterSpacing:3,marginBottom:12}}>LEGEND</div>
            {[{c:"#00ee55",label:"Normal"},{c:"#ffaa00",label:"Suspicious"},{c:"#ff4400",label:"Anomaly"}].map(({c,label})=>(
              <div key={label} style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
                <div style={{width:10,height:10,borderRadius:"50%",background:c,boxShadow:`0 0 6px ${c}`,flexShrink:0}}/>
                <span style={{fontSize:8,color:"#2a6a3a",letterSpacing:1}}>{label}</span>
              </div>
            ))}
            <div style={{marginTop:"auto",fontSize:8,color:"#1a6a2a",lineHeight:1.8,letterSpacing:1}}>28° 42.00 N<br/>77° 12.00 E</div>
          </div>
        </div>

        <Ticker logs={logs} scanning={scanning} analysing={analysing} verdict={verdict}/>
      </div>

      {/* CONSOLE OVERLAY — renders in foreground */}
      {showConsole && <ConsoleOverlay logs={logs} onClose={()=>setConsole(false)}/>}
    </>
  );
}