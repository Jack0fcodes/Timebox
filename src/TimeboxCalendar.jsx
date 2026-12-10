import React, { useState, useRef, useEffect } from "react";

// ── data ─────────────────────────────────────────────────────────────────────

// defined early so thisWeekDay can use it at module level
const fmtDate = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;

// helper — get a date string for the current week offset by day index (0=Sun)
const thisWeekDay = (dayIndex) => {
  const now = new Date();
  const sun = new Date(now);
  sun.setDate(now.getDate() - now.getDay());
  sun.setDate(sun.getDate() + dayIndex);
  return fmtDate(sun);
};

const INITIAL_TASKS = [
  { id:1,  name:"Logo Design - ABC Corp",        date:thisWeekDay(1), startTime:"09:00", endTime:"11:00", priority:"high",   status:"in-progress", notes:"Final revisions needed", amount:1200 },
  { id:2,  name:"Character Design - Game Studio", date:thisWeekDay(1), startTime:"14:00", endTime:"17:00", priority:"medium", status:"updated",     notes:"Client approved concept", amount:800 },
  { id:3,  name:"Website Mockup - Tech Startup",  date:thisWeekDay(2), startTime:"10:00", endTime:"13:00", priority:"high",   status:"in-progress", notes:"Homepage design",         amount:2500 },
  { id:4,  name:"Social Media Graphics",           date:thisWeekDay(2), startTime:"14:00", endTime:"15:30", priority:"medium", status:"in-progress", notes:"10 Instagram posts",      amount:400 },
  { id:5,  name:"Brand Identity - Restaurant",     date:thisWeekDay(3), startTime:"09:30", endTime:"11:00", priority:"low",    status:"updated",     notes:"Menu design completed",   amount:0 },
  { id:6,  name:"UI Kit - SaaS Platform",          date:thisWeekDay(3), startTime:"13:00", endTime:"16:00", priority:"high",   status:"in-progress", notes:"Component library v2",    amount:3200 },
  { id:7,  name:"Pitch Deck - Fintech",            date:thisWeekDay(4), startTime:"10:00", endTime:"12:00", priority:"medium", status:"updated",     notes:"12 slides, brand colors", amount:950 },
  { id:8,  name:"Icon Set - Mobile App",           date:thisWeekDay(4), startTime:"14:30", endTime:"16:30", priority:"low",    status:"delayed",     notes:"48 custom icons",         amount:600 },
  { id:9,  name:"Landing Page - E-commerce",       date:thisWeekDay(5), startTime:"09:00", endTime:"12:00", priority:"high",   status:"in-progress", notes:"Hero + 3 sections",       amount:1800 },
  { id:10, name:"Photography Edit - Portfolio",    date:thisWeekDay(6), startTime:"11:00", endTime:"13:00", priority:"low",    status:"updated",     notes:"20 photos, light grade",  amount:350 },
];

const COMPLETED_TASKS = [
  { id: "c1", name: "Brand Refresh", amount: 1800, completionDate: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 10).toISOString() },
  { id: "c2", name: "Poster Design", amount: 300, completionDate: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 20).toISOString() },
];

// ── design tokens — Neutral dark grey · Red · Blue · Yellow ──────────────────

const T = {
  // backgrounds — true dark grey scale
  bg:        "#111111",
  surface:   "rgba(255,255,255,0.025)",
  surfaceHov:"rgba(255,255,255,0.025)",
  glass:     "rgba(255,255,255,0.035)",
  glassHov:  "rgba(255,255,255,0.08)",
  border:    "rgba(255,255,255,0.08)",
  borderHov: "rgba(255,255,255,0.13)",
  // text
  text:      "#F2F2F2",
  textSub:   "rgba(242,242,242,0.40)",
  textMute:  "rgba(242,242,242,0.18)",
  // three accent colors
  red:       "#FF453A",   // Apple systemRed
  blue:      "#0A84FF",   // Apple systemBlue
  yellow:    "#FFD60A",   // Apple systemYellow
  green:     "#30D158",   // Apple systemGreen
  purple:    "#BF5AF2",   // Apple systemPurple
  orange:    "#FF9F0A",   // Apple systemOrange
  teal:      "#64D2FF",   // Apple systemTeal
  finActive: "#30D158", finHalf: "#0A84FF", finLast: "#BF5AF2",   // finance (themeable)
  chartFrom: "#0A84FF", chartTo: "#30D158",                        // line chart (themeable)
  // neutral greys
  grey1:     "#181818",   // darkest surface
  grey2:     "#1c1c1c",   // card bg
  grey3:     "#202020",   // input bg
  grey4:     "#252525",   // borders
  grey5:     "#606060",   // muted text
  radius:    12,
  radiusSm:  8,
};

// Task card — flat solid colors, no gradient
const PRIORITY_GRAD = {
  high:   "linear-gradient(160deg, rgba(255,69,58,0.46) 0%, rgba(255,69,58,0.18) 100%)",
  medium: "linear-gradient(160deg, rgba(10,132,255,0.44) 0%, rgba(10,132,255,0.16) 100%)",
  low:    "linear-gradient(160deg, rgba(48,209,88,0.40) 0%, rgba(48,209,88,0.15) 100%)",
};
const PRIORITY_BDR = {
  high:   "rgba(255,130,120,0.38)",
  medium: "rgba(110,185,255,0.38)",
  low:    "rgba(110,235,150,0.34)",
};
const PRIORITY_ACCENT = { high: T.red, medium: T.blue, low: T.green };
const STATUS_COLOR = { "in-progress": T.teal, updated: T.purple, delayed: T.orange };

// ── helpers ───────────────────────────────────────────────────────────────────

const fi = v => "$" + Math.round(v).toLocaleString();
const calcDur = (s, e) => {
  const [sh,sm] = s.split(":").map(Number), [eh,em] = e.split(":").map(Number);
  return ((eh*60+em)-(sh*60+sm))/60;
};
const getWeekDates = d => {
  const c = new Date(d), f = c.getDate() - c.getDay();
  return Array.from({length:7}, (_,i) => { const x=new Date(c); x.setDate(f+i); return x; });
};

// ── shared style builders ─────────────────────────────────────────────────────

// Liquid Glass — translucent layer, strong blur + saturation, specular rim light
const GLASS_RIM = "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(255,255,255,0.04), inset 1px 0 0 rgba(255,255,255,0.06), inset -1px 0 0 rgba(255,255,255,0.06)";
let GLASS_BLUR = "blur(28px) saturate(180%)";

const glassCard = (extra = {}) => ({
  background: "linear-gradient(145deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 55%, rgba(255,255,255,0.05) 100%)",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 12,
  backdropFilter: GLASS_BLUR,
  WebkitBackdropFilter: GLASS_BLUR,
  boxShadow: `0 10px 40px rgba(0,0,0,0.45), ${GLASS_RIM}`,
  ...extra,
});

const glassBtn = (extra = {}) => ({
  background: "linear-gradient(160deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.05) 100%)",
  border: "1px solid rgba(255,255,255,0.16)",
  borderRadius: 9,
  color: T.text,
  cursor: "pointer",
  backdropFilter: "blur(20px) saturate(180%)",
  WebkitBackdropFilter: "blur(20px) saturate(180%)",
  boxShadow: `0 2px 10px rgba(0,0,0,0.3), ${GLASS_RIM}`,
  transition: "all .18s ease",
  ...extra,
});

// ── TaskBlock ─────────────────────────────────────────────────────────────────

function TaskBlock({ task, onEdit, onArchive }) {
  const [hov, setHov] = useState(false);
  const h = Math.max(calcDur(task.startTime, task.endTime) * 54, 70);
  return (
    <div
      onClick={() => onEdit(task)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        height: h,
        borderRadius: 10,
        padding: "10px 11px",
        background: PRIORITY_GRAD[task.priority],
        border: `1px solid ${PRIORITY_BDR[task.priority]}`,
        backdropFilter: GLASS_BLUR,
        WebkitBackdropFilter: GLASS_BLUR,
        boxShadow: hov
          ? `0 14px 34px rgba(0,0,0,0.5), ${GLASS_RIM}`
          : `0 4px 16px rgba(0,0,0,0.35), ${GLASS_RIM}`,
        position: "relative",
        cursor: "pointer",
        transform: hov ? "translateY(-2px)" : "translateY(0)",
        transition: "all .16s ease",
        overflow: "hidden",
      }}
    >
      {/* top shimmer line */}
      <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:"linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)" }} />

      {/* status dot — top right */}
      <span style={{
        position:"absolute", top:10, right:10,
        width:6, height:6, borderRadius:"50%",
        background: STATUS_COLOR[task.status] || "#888",
        display:"block",
      }} />

      {/* project name — top, no wrapping beyond 2 lines */}
      <div style={{
        fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.95)",
        lineHeight:1.35, paddingRight:16,
        display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden",
      }}>
        {task.name}
      </div>

      {/* time — pinned bottom left */}
      <div style={{
        position:"absolute", bottom:9, left:11,
        fontSize:9, fontWeight:500, letterSpacing:".03em",
        color:"rgba(255,255,255,0.5)",
      }}>
        {task.startTime}{task.endTime !== task.startTime ? ` – ${task.endTime}` : ""}
      </div>

      {/* hover action buttons */}
      {hov && (
        <div style={{ position:"absolute", bottom:5, right:6, display:"flex", gap:3 }}>
          <button onClick={e=>{e.stopPropagation();onEdit(task);}}
            style={{ background:"rgba(0,0,0,0.28)", border:"1px solid rgba(255,255,255,0.18)", padding:4, borderRadius:5, cursor:"pointer", display:"flex" }}>
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button onClick={e=>{e.stopPropagation();onArchive(task.id);}}
            style={{ background:"rgba(0,0,0,0.28)", border:"1px solid rgba(255,255,255,0.18)", padding:4, borderRadius:5, cursor:"pointer", display:"flex" }}>
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="2"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>
          </button>
        </div>
      )}
    </div>
  );
}

// ── WeekView ──────────────────────────────────────────────────────────────────

function WeekView({ tasks, currentWeek, onEdit, onArchive }) {
  const wd = getWeekDates(currentWeek);
  const today = fmtDate(new Date());
  const DN = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(7,minmax(0,1fr))", gap:5 }}>
      {wd.map((date, idx) => {
        const ds = fmtDate(date);
        const dayTasks = tasks.filter(t=>t.date===ds).sort((a,b)=>a.startTime.localeCompare(b.startTime));
        const isToday = ds === today;
        return (
          <div key={ds} style={{ display:"flex", flexDirection:"column" }}>
            <div style={{
              textAlign:"center", padding:"7px 4px", borderRadius:10, marginBottom:7,
              background: isToday ? `linear-gradient(160deg, ${rgba(T.red,0.42)}, ${rgba(T.red,0.14)})` : "linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))",
              border: `1px solid ${isToday ? rgba(lighten(T.red,0.4),0.5) : "rgba(255,255,255,0.12)"}`,
              backdropFilter:GLASS_BLUR, WebkitBackdropFilter:GLASS_BLUR,
              boxShadow: isToday ? `0 6px 20px ${rgba(T.red,0.22)}, ${GLASS_RIM}` : GLASS_RIM,
            }}>
              <div style={{ fontSize:8, textTransform:"uppercase", letterSpacing:".1em", fontWeight:600, color: isToday ? lighten(T.red,0.6) : T.textMute }}>{DN[idx]}</div>
              <div style={{ fontSize:16, fontWeight:700, color: T.text, marginTop:1 }}>{date.getDate()}</div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:6, minHeight:240 }}>
              {dayTasks.map(task => <TaskBlock key={task.id} task={task} onEdit={onEdit} onArchive={onArchive} />)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── MonthView ─────────────────────────────────────────────────────────────────

function MonthView({ tasks, currentMonth, onEdit, onDayClick }) {
  const yr=currentMonth.getFullYear(), mo=currentMonth.getMonth();
  const today=fmtDate(new Date());
  const firstDay=new Date(yr,mo,1).getDay(), dim=new Date(yr,mo+1,0).getDate(), dpm=new Date(yr,mo,0).getDate();
  const DN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const cells=[];
  for(let i=firstDay-1;i>=0;i--){const d=dpm-i,pm=mo===0?11:mo-1,py=mo===0?yr-1:yr;cells.push({day:d,ds:`${py}-${String(pm+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`,other:true});}
  for(let d=1;d<=dim;d++)cells.push({day:d,ds:`${yr}-${String(mo+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`,other:false});
  const rem=cells.length%7===0?0:7-(cells.length%7);
  for(let n=1;n<=rem;n++){const nm=mo===11?0:mo+1,ny=mo===11?yr+1:yr;cells.push({day:n,ds:`${ny}-${String(nm+1).padStart(2,"0")}-${String(n).padStart(2,"0")}`,other:true});}

  return (
    <div>
      {/* day-of-week headers */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:3, marginBottom:3 }}>
        {DN.map(n=>(
          <div key={n} style={{ textAlign:"center", fontSize:9, textTransform:"uppercase", letterSpacing:".08em", color:T.textMute, padding:"3px 0", fontWeight:600 }}>{n}</div>
        ))}
      </div>

      {/* cell grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:3 }}>
        {cells.map(({day,ds,other},i)=>{
          const dt=tasks.filter(t=>t.date===ds).sort((a,b)=>a.startTime.localeCompare(b.startTime));
          const isToday=ds===today;
          return (
            <div key={i} onClick={()=>!other&&onDayClick(ds)}
              onMouseEnter={e=>{ if(!other&&!isToday) e.currentTarget.style.borderColor="rgba(255,255,255,0.14)"; }}
              onMouseLeave={e=>{ if(!other&&!isToday) e.currentTarget.style.borderColor="rgba(255,255,255,0.08)"; }}
              style={{
                minHeight:76,
                borderRadius:9,
                padding:"6px 5px",
                cursor: other ? "default" : "pointer",
                opacity: other ? 0.2 : 1,
                border: `1px solid ${isToday ? rgba(lighten(T.red,0.4),0.5) : "rgba(255,255,255,0.10)"}`,
                background: isToday ? `linear-gradient(160deg, ${rgba(T.red,0.34)}, ${rgba(T.red,0.10)})` : "linear-gradient(160deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02))",
                boxShadow: GLASS_RIM,
                transition: "border-color .15s",
                overflow: "hidden",
                boxSizing: "border-box",
              }}
            >
              {/* day number */}
              <div style={{ marginBottom:5 }}>
                {isToday ? (
                  <span style={{
                    display:"inline-flex", alignItems:"center", justifyContent:"center",
                    width:22, height:22, borderRadius:"50%",
                    background:T.red, fontSize:11, fontWeight:700, color:"#fff",
                  }}>{day}</span>
                ) : (
                  <span style={{ fontSize:11, fontWeight:500, color:T.textSub }}>{day}</span>
                )}
              </div>

              {/* task dots + name */}
              {dt.slice(0,3).map(task=>(
                <div key={task.id} onClick={e=>{e.stopPropagation();onEdit(task);}} title={task.name}
                  style={{ display:"flex", alignItems:"center", gap:4, marginBottom:3, cursor:"pointer" }}>
                  <span style={{ width:5, height:5, borderRadius:"50%", flexShrink:0, background:PRIORITY_ACCENT[task.priority] }} />
                  <span style={{ fontSize:9, fontWeight:500, color:T.textSub, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{task.name}</span>
                </div>
              ))}
              {dt.length>3 && (
                <div style={{ fontSize:9, color:T.textMute, marginTop:1 }}>+{dt.length-3}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── MonthlyChart ──────────────────────────────────────────────────────────────

function MonthlyChart({ tasks, completedTasks }) {
  const wrapRef = useRef(null);
  const [dims, setDims] = useState({ w: 300, h: 170 });

  useEffect(() => {
    const el = wrapRef.current; if (!el) return;
    setDims({ w: Math.round(el.offsetWidth || 300), h: 170 });
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(entries => {
      const { width } = entries[0].contentRect;
      setDims({ w: Math.round(width), h: 170 });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const now = new Date();
  // real data per month
  const rawData = Array.from({ length: 8 }, (_, i) => {
    const mo  = new Date(now.getFullYear(), now.getMonth() - (7 - i), 1);
    const me  = new Date(now.getFullYear(), now.getMonth() - (7 - i) + 1, 0);
    const active = tasks.filter(t => { const d = new Date(t.date + "T00:00:00"); return d >= mo && d <= me; });
    const comp   = completedTasks.filter(t => t.completionDate && new Date(t.completionDate) >= mo && new Date(t.completionDate) <= me);
    return { val: Math.round(active.reduce((s,t)=>s+(t.amount||0),0)+comp.reduce((s,t)=>s+(t.amount||0),0)), mo };
  });

  // add mid-point volatility — insert extra waypoints between each real data point
  // so the line actually waves rather than staying flat
  const volatile = [];
  for (let i = 0; i < rawData.length; i++) {
    volatile.push({ x: i * 2, val: rawData[i].val, real: true, mo: rawData[i].mo });
    if (i < rawData.length - 1) {
      const mid = (rawData[i].val + rawData[i+1].val) / 2;
      const wave = mid + (Math.sin(i * 2.3) * mid * 0.35); // deterministic wave
      volatile.push({ x: i * 2 + 1, val: Math.max(0, Math.round(wave)), real: false });
    }
  }

  const { w, h } = dims;
  const PT = 20, PB = 22, PL = 10, PR = 20;
  const cw = w - PL - PR, ch = h - PT - PB;
  const totalPts = volatile.length;
  const maxX = volatile[totalPts - 1].x;
  const mx = Math.max(...volatile.map(p => p.val), 200);
  const xs = x => PL + (x / maxX) * cw;
  const ys = v => PT + ch - (v / mx) * ch;

  const pts = volatile.map(p => [xs(p.x), ys(p.val)]);

  // smooth cubic bezier through all points
  let linePath = `M ${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const tension = 0.5;
    const cp1x = pts[i][0] + (pts[i+1][0] - pts[i][0]) * tension;
    const cp1y = pts[i][1];
    const cp2x = pts[i+1][0] - (pts[i+1][0] - pts[i][0]) * tension;
    const cp2y = pts[i+1][1];
    linePath += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${pts[i+1][0]},${pts[i+1][1]}`;
  }
  const fillPath = linePath + ` L ${pts[pts.length-1][0]},${h-PB} L ${pts[0][0]},${h-PB} Z`;

  const endX = pts[pts.length - 1][0];
  const endY = pts[pts.length - 1][1];
  const uid = "chart";

  return (
    <div ref={wrapRef} style={{ width: "100%", position: "relative" }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
        <defs>
          <linearGradient id={`${uid}-stroke`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor={T.chartFrom} stopOpacity="0.95" />
            <stop offset="100%" stopColor={T.chartTo}   stopOpacity="1"   />
          </linearGradient>
          <linearGradient id={`${uid}-fill`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%"   stopColor={T.chartFrom} stopOpacity="0.18" />
            <stop offset="100%" stopColor={T.chartFrom} stopOpacity="0"    />
          </linearGradient>
          {/* no glow filters */}
        </defs>

        {/* area fill */}
        <path d={fillPath} fill={`url(#${uid}-fill)`} />

        {/* main line */}
        <path d={linePath} fill="none" stroke={`url(#${uid}-stroke)`} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* endpoint dot — clean, no glow */}
        <circle cx={endX} cy={endY} r={5} fill="#F2F2F2" />
        <circle cx={endX} cy={endY} r={2.5} fill={T.chartTo} />

        {/* first + last month labels */}
        {[rawData[0], rawData[rawData.length-1]].map((d, i) => (
          <text key={i}
            x={i === 0 ? PL : pts[pts.length-1][0]}
            y={h - 4}
            textAnchor={i === 0 ? "start" : "end"}
            style={{ fontSize:9, fill:"rgba(255,255,255,0.22)", fontFamily:"-apple-system,sans-serif" }}>
            {d.mo.toLocaleDateString("en-US", { month: "short" })}
          </text>
        ))}
      </svg>
    </div>
  );
}

// ── Form input helper ─────────────────────────────────────────────────────────

const Inp = ({ type="text", placeholder, value, onChange, style={} }) => (
  <input type={type} placeholder={placeholder} value={value} onChange={onChange}
    style={{ background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.14)", boxShadow:"inset 0 1px 2px rgba(0,0,0,0.35), inset 0 -1px 0 rgba(255,255,255,0.05)", borderRadius:8, color:T.text, padding:"8px 11px", fontSize:13, width:"100%", boxSizing:"border-box", outline:"none", backdropFilter:"blur(12px)", WebkitBackdropFilter:"blur(12px)", ...style }}
  />
);

const Sel = ({ value, onChange, children, style={} }) => (
  <select value={value} onChange={onChange}
    style={{ background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.14)", boxShadow:"inset 0 1px 2px rgba(0,0,0,0.35), inset 0 -1px 0 rgba(255,255,255,0.05)", borderRadius:8, color:T.text, padding:"8px 11px", fontSize:13, width:"100%", outline:"none", backdropFilter:"blur(12px)", WebkitBackdropFilter:"blur(12px)", ...style }}>
    {children}
  </select>
);

// ── LegendItem — symbol at rest, label fades in on hover ─────────────────────

function LegendItem({ color, label, shape }) {
  const [hov, setHov] = useState(false);
  return (
    <span
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ display:"flex", alignItems:"center", gap:5, cursor:"default", padding:"3px 7px", borderRadius:6, border:`1px solid ${hov ? color+"66" : "transparent"}`, background: hov ? `${color}18` : "transparent", transition:"all .18s" }}
    >
      {shape === "sq"
        ? <span style={{ width:9, height:9, borderRadius:3, background:color, display:"inline-block", flexShrink:0 }} />
        : <span style={{ width:7, height:7, borderRadius:"50%", background:color, display:"inline-block", flexShrink:0, boxShadow: hov ? `0 0 6px ${color}` : "none", transition:"box-shadow .18s" }} />
      }
      <span style={{ fontSize:10, fontWeight:600, color: hov ? color : "transparent", maxWidth: hov ? 80 : 0, overflow:"hidden", whiteSpace:"nowrap", transition:"max-width .2s ease, color .15s", letterSpacing:".01em" }}>{label}</span>
    </span>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

// ── SectionTitle — icon always visible, label slides in on hover ──────────────

function SectionTitle({ icon, label }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ display:"flex", alignItems:"center", gap: hov ? 8 : 0, marginBottom:16, cursor:"default", transition:"gap .2s", height:32 }}
    >
      <div style={{
        width:32, height:32, borderRadius:9, flexShrink:0,
        background: hov ? "linear-gradient(160deg, rgba(255,255,255,0.18), rgba(255,255,255,0.06))" : "linear-gradient(160deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))",
        border:`1px solid ${hov ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.14)"}`,
        backdropFilter:"blur(20px) saturate(180%)", WebkitBackdropFilter:"blur(20px) saturate(180%)",
        display:"flex", alignItems:"center", justifyContent:"center",
        transition:"all .2s",
        boxShadow: GLASS_RIM,
      }}>
        {icon}
      </div>
      <span style={{
        fontSize:11, fontWeight:600, color:T.textSub,
        textTransform:"uppercase", letterSpacing:".08em",
        maxWidth: hov ? 180 : 0, overflow:"hidden", whiteSpace:"nowrap",
        opacity: hov ? 1 : 0, transition:"max-width .2s ease, opacity .15s ease",
        lineHeight:"32px",
      }}>{label}</span>
    </div>
  );
}

// ── Theme engine ──────────────────────────────────────────────────────────────

const hexToRgb = h => { const n = parseInt(h.replace("#",""), 16); return [(n>>16)&255, (n>>8)&255, n&255]; };
const rgba = (h, a) => { const [r,g,b] = hexToRgb(h); return `rgba(${r},${g},${b},${a})`; };
const lighten = (h, amt = 0.35) => {
  const [r,g,b] = hexToRgb(h).map(v => Math.round(v + (255 - v) * amt));
  return "#" + [r,g,b].map(v => v.toString(16).padStart(2,"0")).join("");
};

const PRESETS = [
  { id:"apple",  name:"Apple",  high:"#FF453A", medium:"#0A84FF", low:"#30D158", glow1:"#0A84FF", glow2:"#BF5AF2", glow3:"#30D158", finActive:"#30D158", finHalf:"#0A84FF", finLast:"#BF5AF2", chartFrom:"#0A84FF", chartTo:"#30D158" },
  { id:"sunset", name:"Sunset", high:"#FF375F", medium:"#FF9F0A", low:"#FFD60A", glow1:"#FF375F", glow2:"#FF9F0A", glow3:"#BF5AF2", finActive:"#FFD60A", finHalf:"#FF9F0A", finLast:"#FF375F", chartFrom:"#FF375F", chartTo:"#FFD60A" },
  { id:"ocean",  name:"Ocean",  high:"#5E5CE6", medium:"#0A84FF", low:"#64D2FF", glow1:"#0A84FF", glow2:"#64D2FF", glow3:"#5E5CE6", finActive:"#64D2FF", finHalf:"#0A84FF", finLast:"#5E5CE6", chartFrom:"#5E5CE6", chartTo:"#64D2FF" },
  { id:"forest", name:"Forest", high:"#FF9F0A", medium:"#30D158", low:"#64D2FF", glow1:"#30D158", glow2:"#64D2FF", glow3:"#FFD60A", finActive:"#30D158", finHalf:"#64D2FF", finLast:"#FFD60A", chartFrom:"#64D2FF", chartTo:"#30D158" },
  { id:"grape",  name:"Grape",  high:"#FF375F", medium:"#BF5AF2", low:"#5E5CE6", glow1:"#BF5AF2", glow2:"#FF375F", glow3:"#5E5CE6", finActive:"#BF5AF2", finHalf:"#5E5CE6", finLast:"#FF375F", chartFrom:"#5E5CE6", chartTo:"#BF5AF2" },
  { id:"mono",   name:"Mono",   high:"#F2F2F2", medium:"#A8A8A8", low:"#6E6E6E", glow1:"#FFFFFF", glow2:"#FFFFFF", glow3:"#FFFFFF", finActive:"#F2F2F2", finHalf:"#A8A8A8", finLast:"#6E6E6E", chartFrom:"#6E6E6E", chartTo:"#F2F2F2" },
];
const DEFAULT_THEME = { ...PRESETS[0], backgroundColor:"#111111", glowStrength:50, blur:28 };

// Pushes the chosen theme into the shared style tokens (called at the top of every root render)
function applyTheme(th) {
  T.bg = th.backgroundColor || "#111111";
  T.red = th.high; T.blue = th.medium; T.green = th.low;
  T.finActive = th.finActive; T.finHalf = th.finHalf; T.finLast = th.finLast;
  T.chartFrom = th.chartFrom; T.chartTo = th.chartTo;
  ["high","medium","low"].forEach(k => {
    PRIORITY_ACCENT[k] = th[k];
    PRIORITY_GRAD[k]   = `linear-gradient(160deg, ${rgba(th[k],0.46)} 0%, ${rgba(th[k],0.18)} 100%)`;
    PRIORITY_BDR[k]    = rgba(lighten(th[k],0.4), 0.38);
  });
  GLASS_BLUR = `blur(${th.blur}px) saturate(180%)`;
}

function ambientBackground(th) {
  const k = th.glowStrength / 50;
  const a = v => Math.min(0.9, v * k);
  return [
    `radial-gradient(520px 380px at 12% 8%, ${rgba(th.glow1, a(0.24))}, transparent 70%)`,
    `radial-gradient(480px 360px at 88% 22%, ${rgba(th.glow2, a(0.17))}, transparent 70%)`,
    `radial-gradient(520px 420px at 70% 92%, ${rgba(th.glow3, a(0.14))}, transparent 70%)`,
  ].join(", ");
}

function SettingsPanel({ theme, setTheme }) {
  const set = (k, v) => setTheme(t => ({ ...t, [k]: v }));
  const label = { fontSize:10, fontWeight:600, textTransform:"uppercase", letterSpacing:".08em", color:T.textMute, marginBottom:8 };
  const swatch = k => (
    <label style={{ position:"relative", width:24, height:24, borderRadius:8, background:theme[k], border:"1px solid rgba(255,255,255,0.28)", boxShadow:GLASS_RIM, cursor:"pointer", display:"block", overflow:"hidden", flexShrink:0 }}>
      <input type="color" value={theme[k]} onChange={e => set(k, e.target.value.toUpperCase())}
        style={{ position:"absolute", inset:0, opacity:0, width:"100%", height:"100%", cursor:"pointer", border:"none", padding:0 }} />
    </label>
  );
  const slider = (k, text, min, max, unit) => (
    <div style={{ marginTop:10 }}>
      <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:T.textSub, marginBottom:4 }}>
        <span>{text}</span><span>{theme[k]}{unit}</span>
      </div>
      <input type="range" min={min} max={max} value={theme[k]} onChange={e => set(k, Number(e.target.value))}
        style={{ width:"100%", accentColor:theme.medium, margin:0 }} />
    </div>
  );
  const divider = <div style={{ height:1, background:"rgba(255,255,255,0.08)", margin:"14px 0" }} />;

  return (
    <div style={{
      position:"absolute", top:42, right:0, width:296, zIndex:60, padding:14, borderRadius:12, maxHeight:"calc(100vh - 80px)", overflowY:"auto",
      background:"rgba(28,28,30,0.74)", border:"1px solid rgba(255,255,255,0.14)",
      backdropFilter:"blur(40px) saturate(180%)", WebkitBackdropFilter:"blur(40px) saturate(180%)",
      boxShadow:`0 24px 60px rgba(0,0,0,0.6), ${GLASS_RIM}`,
    }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
        <span style={{ fontSize:13, fontWeight:600, color:T.text }}>Appearance</span>
        <button onClick={() => setTheme(DEFAULT_THEME)} style={{ ...glassBtn({ padding:"3px 10px", fontSize:11, borderRadius:7 }) }}>Reset</button>
      </div>

      <div style={label}>Theme</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6 }}>
        {PRESETS.map(p => {
          const active = ["high","medium","low","glow1","glow2","glow3"].every(k => theme[k].toLowerCase() === p[k].toLowerCase());
          return (
            <button key={p.id} onClick={() => setTheme(t => ({ ...t, ...p }))} style={{
              display:"flex", alignItems:"center", gap:7, padding:"7px 9px", borderRadius:8, cursor:"pointer",
              background: active ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.05)",
              border:`1px solid ${active ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.10)"}`, color:T.text, fontSize:12,
            }}>
              <span style={{ display:"flex", gap:3 }}>
                {[p.high, p.medium, p.low].map((c,i) => <span key={i} style={{ width:9, height:9, borderRadius:"50%", background:c }} />)}
              </span>
              {p.name}
            </button>
          );
        })}
      </div>

      {divider}
      <div style={label}>Accents</div>
      <div style={{ display:"flex", gap:14 }}>
        {[["high","High"],["medium","Medium"],["low","Low"]].map(([k,t]) => (
          <div key={k} style={{ display:"flex", alignItems:"center", gap:7 }}>
            {swatch(k)}<span style={{ fontSize:11, color:T.textSub }}>{t}</span>
          </div>
        ))}
      </div>

      {divider}
      <div style={label}>Finance</div>
      <div style={{ display:"flex", gap:14 }}>
        {[["finActive","Active"],["finHalf","Half"],["finLast","Last mo."]].map(([k,t]) => (
          <div key={k} style={{ display:"flex", alignItems:"center", gap:7 }}>
            {swatch(k)}<span style={{ fontSize:11, color:T.textSub }}>{t}</span>
          </div>
        ))}
      </div>

      {divider}
      <div style={label}>Line chart</div>
      <div style={{ display:"flex", gap:14 }}>
        {[["chartFrom","Start"],["chartTo","End"]].map(([k,t]) => (
          <div key={k} style={{ display:"flex", alignItems:"center", gap:7 }}>
            {swatch(k)}<span style={{ fontSize:11, color:T.textSub }}>{t}</span>
          </div>
        ))}
      </div>

      {divider}
      <div style={label}>Background color</div>
      <div style={{ display:"flex", alignItems:"center", gap:9 }}>
        {swatch("backgroundColor")}
        <span style={{ fontSize:11, color:T.textSub }}>{theme.backgroundColor || "#111111"}</span>
      </div>

      {divider}
      <div style={label}>Background glow</div>
      <div style={{ display:"flex", gap:10 }}>
        {swatch("glow1")}{swatch("glow2")}{swatch("glow3")}
      </div>
      {slider("glowStrength", "Glow intensity", 0, 100, "%")}

      {divider}
      <div style={label}>Glass</div>
      {slider("blur", "Blur amount", 0, 60, "px")}
    </div>
  );
}

const EMPTY_FORM = { name:"", date:"", startTime:"", endTime:"", priority:"medium", status:"in-progress", notes:"", amount:"" };

export default function TimeboxCalendar() {
  const [tasks,    setTasks]    = useState(INITIAL_TASKS);
  const [archived, setArchived] = useState([]);
  const [view,     setView]     = useState("week");
  const [week,     setWeek]     = useState(new Date());
  const [month,    setMonth]    = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [form,     setForm]     = useState(EMPTY_FORM);
  const [editId,   setEditId]   = useState(null);
  const [theme,    setTheme]    = useState(DEFAULT_THEME);
  const [showSettings, setShowSettings] = useState(false);
  applyTheme(theme);

  const wd = getWeekDates(week);
  const yr = month.getFullYear(), mo = month.getMonth();

  // stats
  const viewTasks = view==="week"
    ? tasks.filter(t=>{const d=new Date(t.date+"T00:00:00");return d>=wd[0]&&d<=wd[6];})
    : tasks.filter(t=>{const d=new Date(t.date+"T00:00:00");return d>=new Date(yr,mo,1)&&d<=new Date(yr,mo+1,0);});
  const totalHours = viewTasks.reduce((a,t)=>a+calcDur(t.startTime,t.endTime),0);

  // finance
  const totalActive = tasks.reduce((s,t)=>s+(t.amount||0),0);
  const halfUpfront = totalActive / 2;
  const now = new Date();
  const lastMonthTotal = COMPLETED_TASKS
    .filter(t=>t.completionDate&&new Date(t.completionDate)>=new Date(now.getFullYear(),now.getMonth()-1,1)&&new Date(t.completionDate)<=new Date(now.getFullYear(),now.getMonth(),0))
    .reduce((s,t)=>s+(t.amount||0),0);

  const navigate = dir => {
    if(view==="week"){const d=new Date(week);d.setDate(d.getDate()+dir*7);setWeek(d);}
    else{const d=new Date(month);d.setMonth(d.getMonth()+dir);setMonth(d);}
  };

  const navTitle = view==="week"
    ? `${wd[0].toLocaleDateString("en-US",{month:"short",day:"numeric"})} – ${wd[6].toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}`
    : new Date(yr,mo,1).toLocaleDateString("en-US",{month:"long",year:"numeric"});

  const openForm = (task=null) => {
    setForm(task ? {name:task.name,date:task.date,startTime:task.startTime,endTime:task.endTime,priority:task.priority,status:task.status,notes:task.notes||"",amount:task.amount||""} : EMPTY_FORM);
    setEditId(task?.id||null);
    setShowForm(true);
  };

  const saveTask = () => {
    const {name,date,startTime,endTime,priority,status,notes,amount}=form;
    if(!name||!date||!startTime||!endTime){alert("Please fill in name, date, start and end time.");return;}
    const task={id:editId||Date.now(),name,date,startTime,endTime,priority,status,notes,amount:parseFloat(amount)||0};
    setTasks(p=>editId?p.map(t=>t.id===editId?task:t):[...p,task]);
    setShowForm(false);setForm(EMPTY_FORM);setEditId(null);
  };

  const archiveTask = id => {
    const t=tasks.find(x=>x.id===id);
    if(t)setArchived(p=>[...p,{...t,archivedAt:new Date().toISOString()}]);
    setTasks(p=>p.filter(x=>x.id!==id));
  };

  // shared styles
  const card = { ...glassCard({ padding:16, marginBottom:10 }) };
  const navBtnStyle = { ...glassBtn({ padding:"6px 12px", fontSize:13 }) };
  const inp = { background:"rgba(255,255,255,0.035)", border:`1px solid ${T.border}`, borderRadius:8, color:T.text, padding:"8px 11px", fontSize:13, width:"100%", boxSizing:"border-box", outline:"none" };

  return (
    <div style={{ backgroundColor:T.bg, backgroundImage:ambientBackground(theme), backgroundAttachment:"fixed", minHeight:"100vh", padding:"14px 14px 24px", fontFamily:"-apple-system,BlinkMacSystemFont,'SF Pro Display',sans-serif", color:T.text, boxSizing:"border-box", overflow:"hidden" }}>

      {/* ── settings (top right) ── */}
      <div style={{ display:"flex", justifyContent:"flex-end", position:"relative", marginBottom:10 }}>
        <button onClick={() => setShowSettings(v => !v)} title="Appearance"
          style={{ ...glassBtn({ width:34, height:34, padding:0, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:9,
            ...(showSettings ? { background:"linear-gradient(160deg, rgba(255,255,255,0.26), rgba(255,255,255,0.10))" } : {}) }) }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2.4" fill="currentColor"/>
            <line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2.4" fill="currentColor"/>
            <line x1="4" y1="17" x2="20" y2="17"/><circle cx="8" cy="17" r="2.4" fill="currentColor"/>
          </svg>
        </button>
        {showSettings && <div onClick={() => setShowSettings(false)} style={{ position:"fixed", inset:0, zIndex:50 }} />}
        {showSettings && <SettingsPanel theme={theme} setTheme={setTheme} />}
      </div>

      {/* ── stat chips ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8, marginBottom:12 }}>
        {[
          {label:"Tasks",  val:viewTasks.length,                                             color:T.text},
          {label:"Hours",  val:totalHours.toFixed(1),                                        color:T.text},
          {label:"High",   val:viewTasks.filter(t=>t.priority==="high").length,              color:T.red},
          {label:"Active", val:viewTasks.filter(t=>t.status==="in-progress").length,         color:T.blue},
        ].map(st=>(
          <div key={st.label} style={glassCard({padding:"10px 12px"})}>
            <div style={{ fontSize:9, textTransform:"uppercase", letterSpacing:".08em", color:T.textMute, marginBottom:4 }}>{st.label}</div>
            <div style={{ fontSize:20, fontWeight:600, color:st.color }}>{st.val}</div>
          </div>
        ))}
      </div>

      {/* ── main layout ── */}
      <div style={{ display:"grid", gridTemplateColumns:"minmax(0,1fr) 260px", gap:12, alignItems:"start" }}>

        {/* left — calendar */}
        <div>
          <div style={card}>

            {/* header */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <SectionTitle
                label="Time-Boxing"
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill={T.textSub}><path d="M6.75 1.5a.75.75 0 0 1 .75.75V3h9V2.25a.75.75 0 0 1 1.5 0V3h.75A2.25 2.25 0 0 1 21 5.25v13.5A2.25 2.25 0 0 1 18.75 21H5.25A2.25 2.25 0 0 1 3 18.75V5.25A2.25 2.25 0 0 1 5.25 3H6V2.25a.75.75 0 0 1 .75-.75ZM5.25 4.5A.75.75 0 0 0 4.5 5.25V6h15V5.25a.75.75 0 0 0-.75-.75H5.25ZM4.5 7.5v11.25c0 .414.336.75.75.75h13.5a.75.75 0 0 0 .75-.75V7.5H4.5Z"/></svg>}
              />
              <button onClick={()=>openForm()} style={{ ...glassBtn({width:34, height:34, padding:0, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:10}) }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
            </div>

            {/* view toggle + nav */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <div style={{ display:"flex", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)", boxShadow:"inset 0 1px 2px rgba(0,0,0,0.3)", backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)", borderRadius:10, padding:3, gap:2 }}>
                {/* week icon */}
                <button onClick={()=>setView("week")} title="Week" style={{
                  background: view==="week" ? "rgba(255,255,255,0.08)" : "transparent",
                  border: view==="week" ? `1px solid ${T.borderHov}` : "1px solid transparent",
                  borderRadius:7, padding:"6px 10px", cursor:"pointer", transition:"all .15s",
                  boxShadow: view==="week"?"0 1px 4px rgba(0,0,0,0.3)":"none",
                  display:"flex", alignItems:"center",
                }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={view==="week"?T.text:T.textSub} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 8H20M4 8V16.8002C4 17.9203 4 18.4801 4.21799 18.9079C4.40973 19.2842 4.71547 19.5905 5.0918 19.7822C5.5192 20 6.07899 20 7.19691 20H16.8031C17.921 20 18.48 20 18.9074 19.7822C19.2837 19.5905 19.5905 19.2842 19.7822 18.9079C20 18.4805 20 17.9215 20 16.8036V8M4 8V7.2002C4 6.08009 4 5.51962 4.21799 5.0918C4.40973 4.71547 4.71547 4.40973 5.0918 4.21799C5.51962 4 6.08009 4 7.2002 4H8M20 8V7.19691C20 6.07899 20 5.5192 19.7822 5.0918C19.5905 4.71547 19.2837 4.40973 18.9074 4.21799C18.4796 4 17.9203 4 16.8002 4H16M8 4H16M8 4V2M16 4V2M16 12H8"/>
                  </svg>
                </button>

                {/* month icon */}
                <button onClick={()=>setView("month")} title="Month" style={{
                  background: view==="month" ? "rgba(255,255,255,0.08)" : "transparent",
                  border: view==="month" ? `1px solid ${T.borderHov}` : "1px solid transparent",
                  borderRadius:7, padding:"6px 10px", cursor:"pointer", transition:"all .15s",
                  boxShadow: view==="month"?"0 1px 4px rgba(0,0,0,0.3)":"none",
                  display:"flex", alignItems:"center",
                }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={view==="month"?T.text:T.textSub} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9H21M7 3V5M17 3V5M6 13H8M6 17H8M11 13H13M11 17H13M16 13H18M16 17H18M6.2 21H17.8C18.9201 21 19.4802 21 19.908 20.782C20.2843 20.5903 20.5903 20.2843 20.782 19.908C21 19.4802 21 18.9201 21 17.8V8.2C21 7.07989 21 6.51984 20.782 6.09202C20.5903 5.71569 20.2843 5.40973 19.908 5.21799C19.4802 5 18.9201 5 17.8 5H6.2C5.0799 5 4.51984 5 4.09202 5.21799C3.71569 5.40973 3.40973 5.71569 3.21799 6.09202C3 6.51984 3 7.07989 3 8.2V17.8C3 18.9201 3 19.4802 3.21799 19.908C3.40973 20.2843 3.71569 20.5903 4.09202 20.782C4.51984 21 5.07989 21 6.2 21Z"/>
                  </svg>
                </button>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <button style={navBtnStyle} onClick={()=>navigate(-1)}>←</button>
                <span style={{ fontSize:12, fontWeight:500, color:T.textSub, minWidth:190, textAlign:"center" }}>{navTitle}</span>
                <button style={navBtnStyle} onClick={()=>navigate(1)}>→</button>
              </div>
            </div>

            {/* form — compact strip */}
            {showForm && (
              <div style={{ ...glassCard({padding:"10px 12px", marginBottom:14}), background:"rgba(255,255,255,0.035)", border:`1px solid rgba(255,255,255,0.13)` }}>
                {/* row 1: name · date · start–end · priority · status */}
                <div style={{ display:"flex", gap:6, marginBottom:6, flexWrap:"wrap" }}>
                  <Inp placeholder="Project name" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} style={{flex:"2 1 140px", minWidth:0}} />
                  <Inp type="date" value={form.date} onChange={e=>setForm(p=>({...p,date:e.target.value}))} style={{flex:"1 1 110px", minWidth:0}} />
                  <div style={{ display:"flex", gap:4, flex:"1 1 160px", minWidth:0 }}>
                    <Inp type="time" value={form.startTime} onChange={e=>setForm(p=>({...p,startTime:e.target.value}))} style={{flex:1, minWidth:0}} />
                    <span style={{ color:T.textMute, alignSelf:"center", fontSize:12 }}>–</span>
                    <Inp type="time" value={form.endTime} onChange={e=>setForm(p=>({...p,endTime:e.target.value}))} style={{flex:1, minWidth:0}} />
                  </div>
                  <Sel value={form.priority} onChange={e=>setForm(p=>({...p,priority:e.target.value}))} style={{flex:"1 1 110px", minWidth:0}}>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </Sel>
                  <Sel value={form.status} onChange={e=>setForm(p=>({...p,status:e.target.value}))} style={{flex:"1 1 110px", minWidth:0}}>
                    <option value="in-progress">In progress</option>
                    <option value="updated">Updated</option>
                    <option value="delayed">Delayed</option>
                  </Sel>
                </div>
                {/* row 2: notes · amount · buttons */}
                <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                  <Inp placeholder="Notes" value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))} style={{flex:"3 1 0", minWidth:0}} />
                  <Inp type="number" placeholder="$" value={form.amount} onChange={e=>setForm(p=>({...p,amount:e.target.value}))} style={{flex:"0 0 72px", minWidth:0, textAlign:"right"}} />
                  <button onClick={saveTask} style={{ ...glassBtn({padding:"7px 14px", fontSize:12, fontWeight:600, background:rgba(T.blue,0.30), border:`1px solid ${rgba(lighten(T.blue,0.4),0.5)}`, color:lighten(T.blue,0.45), whiteSpace:"nowrap", flexShrink:0}) }}>
                    {editId ? "Update" : "Add"}
                  </button>
                  <button onClick={()=>{setShowForm(false);setForm(EMPTY_FORM);setEditId(null);}} style={{ ...glassBtn({padding:"7px 10px", fontSize:12, flexShrink:0}) }}>✕</button>
                </div>
              </div>
            )}

            {/* calendar */}
            <div style={{ background:"rgba(0,0,0,0.22)", border:"1px solid rgba(255,255,255,0.08)", boxShadow:"inset 0 2px 12px rgba(0,0,0,0.35)", borderRadius:12, padding:"8px 6px", overflow:"hidden", boxSizing:"border-box" }}>
              {view==="week"
                ? <WeekView tasks={tasks} currentWeek={week} onEdit={openForm} onArchive={archiveTask} />
                : <MonthView tasks={tasks} currentMonth={month} onEdit={openForm} onDayClick={ds=>{setWeek(new Date(ds+"T00:00:00"));setView("week");}} />
              }
            </div>

            {/* legend — symbols at rest, label fades in on hover */}
            <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:12, paddingTop:12, borderTop:`1px solid ${T.border}` }}>
              {[[T.red,"High"],[T.blue,"Med"],[T.green,"Low"]].map(([c,l])=>(
                <LegendItem key={l} color={c} label={l} shape="sq" />
              ))}
              <span style={{ width:1, height:10, background:T.border, display:"inline-block", margin:"0 2px" }} />
              {[[T.teal,"In progress"],[T.purple,"Updated"],[T.orange,"Delayed"]].map(([c,l])=>(
                <LegendItem key={l} color={c} label={l} shape="dot" />
              ))}
            </div>

          </div>
        </div>

        {/* right — finance + archive */}
        <div>
          <div style={card}>
            <SectionTitle
              label="Finance"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill={T.textSub}><path fillRule="evenodd" clipRule="evenodd" d="M13 3.5C13 2.94772 12.5523 2.5 12 2.5C11.4477 2.5 11 2.94772 11 3.5V4.0592C9.82995 4.19942 8.75336 4.58509 7.89614 5.1772C6.79552 5.93745 6 7.09027 6 8.5C6 9.77399 6.49167 10.9571 7.5778 11.7926C8.43438 12.4515 9.58764 12.8385 11 12.959V17.9219C10.2161 17.7963 9.54046 17.5279 9.03281 17.1772C8.32378 16.6874 8 16.0903 8 15.5C8 14.9477 7.55228 14.5 7 14.5C6.44772 14.5 6 14.9477 6 15.5C6 16.9097 6.79552 18.0626 7.89614 18.8228C8.75336 19.4149 9.82995 19.8006 11 19.9408V20.5C11 21.0523 11.4477 21.5 12 21.5C12.5523 21.5 13 21.0523 13 20.5V19.9435C14.1622 19.8101 15.2376 19.4425 16.0974 18.8585C17.2122 18.1013 18 16.9436 18 15.5C18 14.1934 17.5144 13.0022 16.4158 12.1712C15.557 11.5216 14.4039 11.1534 13 11.039V6.07813C13.7839 6.20366 14.4596 6.47214 14.9672 6.82279C15.6762 7.31255 16 7.90973 16 8.5C16 9.05228 16.4477 9.5 17 9.5C17.5523 9.5 18 9.05228 18 8.5C18 7.09027 17.2045 5.93745 16.1039 5.17721C15.2467 4.58508 14.1701 4.19941 13 4.0592V3.5ZM11 6.07814C10.2161 6.20367 9.54046 6.47215 9.03281 6.8228C8.32378 7.31255 8 7.90973 8 8.5C8 9.22601 8.25834 9.79286 8.79722 10.2074C9.24297 10.5503 9.94692 10.8384 11 10.9502V6.07814ZM13 13.047V17.9263C13.7911 17.8064 14.4682 17.5474 14.9737 17.204C15.6685 16.7321 16 16.1398 16 15.5C16 14.7232 15.7356 14.1644 15.2093 13.7663C14.7658 13.4309 14.0616 13.1537 13 13.047Z" fill={T.textSub}/></svg>}
            />

            {/* active */}
            <div style={{ marginBottom:16 }}>
              <div style={{ fontSize:10, color:T.textMute, textTransform:"uppercase", letterSpacing:".06em", marginBottom:4 }}>Active</div>
              <div style={{ fontSize:34, fontWeight:700, color:T.finActive, letterSpacing:"-.02em" }}>{fi(totalActive)}</div>
            </div>

            {/* divider */}
            <div style={{ height:1, background:`linear-gradient(90deg,${T.border},transparent)`, marginBottom:16 }} />

            {/* half upfront + last month side by side */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              {[
                {label:"Half upfront", val:fi(halfUpfront),    color:T.finHalf},
                {label:"Last month",   val:fi(lastMonthTotal), color:T.finLast},
              ].map(item=>(
                <div key={item.label} style={{ background:"linear-gradient(160deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))", border:"1px solid rgba(255,255,255,0.10)", boxShadow:GLASS_RIM, borderRadius:10, padding:"12px 12px" }}>
                  <div style={{ fontSize:9, color:T.textMute, textTransform:"uppercase", letterSpacing:".06em", marginBottom:5 }}>{item.label}</div>
                  <div style={{ fontSize:18, fontWeight:600, color:item.color }}>{item.val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* archived */}
          {archived.length > 0 && (
            <div style={card}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                <span style={{ fontSize:11, fontWeight:600, color:T.textMute, textTransform:"uppercase", letterSpacing:".08em" }}>Archived ({archived.length})</span>
                <button onClick={()=>setArchived([])} style={glassBtn({padding:"3px 9px",fontSize:11})}>Clear</button>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:6, maxHeight:180, overflowY:"auto" }}>
                {archived.map((t,i)=>(
                  <div key={i} style={{ background:"linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))", border:"1px solid rgba(255,255,255,0.09)", boxShadow:GLASS_RIM, borderRadius:8, padding:"8px 10px", opacity:0.7 }}>
                    <div style={{ fontSize:12, color:T.text }}>{t.name}</div>
                    <div style={{ fontSize:10, color:T.textSub, marginTop:2 }}>{t.date} · {t.startTime}–{t.endTime}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── standalone chart card ── */}
      <div style={{ ...glassCard({ padding:20 }), marginTop:14 }}>
        <SectionTitle
          label="Monthly Earnings"
          icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.textSub} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>}
        />
        <MonthlyChart tasks={tasks} completedTasks={COMPLETED_TASKS} />
      </div>
    </div>
  );
}