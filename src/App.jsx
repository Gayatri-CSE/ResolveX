import { useState, useEffect, useRef } from "react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const C = {
  primary: "#2563EB", primaryLight: "#EFF6FF", primaryDark: "#1D4ED8",
  bg: "#F8FAFC", card: "#FFFFFF", border: "#E2E8F0",
  text: "#0F172A", textSub: "#64748B", textMuted: "#94A3B8",
  success: "#10B981", successBg: "#ECFDF5",
  warning: "#F59E0B", warningBg: "#FFFBEB",
  danger: "#EF4444", dangerBg: "#FEF2F2",
  purple: "#8B5CF6", purpleBg: "#F5F3FF",
  orange: "#F97316", orangeBg: "#FFF7ED",
  shadow: "0 1px 3px rgba(0,0,0,.08), 0 1px 2px rgba(0,0,0,.04)",
  shadowMd: "0 4px 12px rgba(0,0,0,.08), 0 2px 4px rgba(0,0,0,.04)",
  shadowLg: "0 10px 32px rgba(0,0,0,.12)",
  radius: 12, radiusSm: 8, radiusLg: 16,
};
const STATUS_META = {
  Submitted:               { color:"#64748B", bg:"#F1F5F9",   label:"Submitted" },
  "Under Review":          { color:"#2563EB", bg:"#EFF6FF",   label:"Under Review" },
  Assigned:                { color:"#8B5CF6", bg:"#F5F3FF",   label:"Assigned" },
  "Work Started":          { color:"#F97316", bg:"#FFF7ED",   label:"Work Started" },
  "In Progress":           { color:"#F97316", bg:"#FFF7ED",   label:"In Progress" },
  "Waiting for Materials": { color:"#F59E0B", bg:"#FFFBEB",   label:"Waiting for Materials" },
  Completed:               { color:"#10B981", bg:"#ECFDF5",   label:"Completed" },
  Closed:                  { color:"#94A3B8", bg:"#F8FAFC",   label:"Closed" },
  Reopened:                { color:"#EF4444", bg:"#FEF2F2",   label:"Reopened" },
};
const STATUS_PIPELINE = ["Submitted","Assigned","In Progress","Completed"];
const PRIORITY_META = {
  Low:       { color: C.success, bg: C.successBg },
  Medium:    { color: C.warning, bg: C.warningBg },
  High:      { color: C.danger,  bg: C.dangerBg },
  Emergency: { color: "#DC2626", bg: "#FEE2E2" },
};
const CATEGORIES = ["AC Issue","Plumbing","Electricity","Water Leakage","Furniture Damage","Cleanliness","Internet/WiFi","Food Complaint","Room Issue","Other"];
const CAT_WORKER_MAP = { "AC Issue":"AC Technician","Plumbing":"Plumber","Water Leakage":"Plumber","Electricity":"Electrician","Internet/WiFi":"Electrician","Furniture Damage":"Carpenter","Room Issue":"Carpenter","Cleanliness":"Cleaning Staff" };
const WORKER_CATS = ["Electrician","Plumber","Carpenter","AC Technician","Cleaning Staff"];
const CAT_ICONS = {"AC Issue":"❄️","Plumbing":"🔧","Electricity":"⚡","Water Leakage":"💧","Furniture Damage":"🪑","Cleanliness":"🧹","Internet/WiFi":"📶","Food Complaint":"🍽️","Room Issue":"🚪","Other":"📋"};

// ─── INITIAL DATABASE ─────────────────────────────────────────────────────────
const INIT_DB = {
  blocks: [
    { id:"BLK-1", name:"Alpha Block", floors:5, roomsPerFloor:20 },
    { id:"BLK-2", name:"Beta Block",  floors:4, roomsPerFloor:15 },
    { id:"BLK-3", name:"Gamma Block", floors:6, roomsPerFloor:18 },
    { id:"BLK-4", name:"Delta Block", floors:3, roomsPerFloor:12 },
  ],
  users: [
    { id:"USR-1", name:"Admin User",      email:"admin@hostel.edu",   password:"admin123",  role:"admin",   blockId:null,    regNo:null },
    { id:"USR-2", name:"Priya Sharma",    email:"priya@hostel.edu",   password:"student1",  role:"student", blockId:"BLK-1", regNo:"REG2021001", floor:2, room:"A-201" },
    { id:"USR-3", name:"Rahul Verma",     email:"rahul@hostel.edu",   password:"student2",  role:"student", blockId:"BLK-2", regNo:"REG2021045", floor:3, room:"B-302" },
    { id:"USR-4", name:"Anjali Nair",     email:"anjali@hostel.edu",  password:"student3",  role:"student", blockId:"BLK-3", regNo:"REG2022010", floor:1, room:"C-108" },
    { id:"USR-5", name:"Warden Kumar",    email:"warden1@hostel.edu", password:"warden1",   role:"warden",  blockId:"BLK-1", regNo:null },
    { id:"USR-6", name:"Warden Meena",    email:"warden2@hostel.edu", password:"warden2",   role:"warden",  blockId:"BLK-2", regNo:null },
    { id:"USR-7", name:"Warden Singh",    email:"warden3@hostel.edu", password:"warden3",   role:"warden",  blockId:"BLK-3", regNo:null },
    { id:"USR-8", name:"Ravi Electrician",email:"ravi@hostel.edu",    password:"worker1",   role:"worker",  blockId:"BLK-1", regNo:null },
    { id:"USR-9", name:"Suresh Plumber",  email:"suresh@hostel.edu",  password:"worker2",   role:"worker",  blockId:"BLK-1", regNo:null },
    { id:"USR-10",name:"Mohan Carpenter", email:"mohan@hostel.edu",   password:"worker3",   role:"worker",  blockId:"BLK-2", regNo:null },
    { id:"USR-11",name:"Kiran AC Tech",   email:"kiran@hostel.edu",   password:"worker4",   role:"worker",  blockId:"BLK-3", regNo:null },
    { id:"USR-12",name:"Lakshmi Cleaner", email:"lakshmi@hostel.edu", password:"worker5",   role:"worker",  blockId:"BLK-1", regNo:null },
  ],
  workers: [
    { id:"WRK-1", userId:"USR-8",  category:"Electrician" },
    { id:"WRK-2", userId:"USR-9",  category:"Plumber" },
    { id:"WRK-3", userId:"USR-10", category:"Carpenter" },
    { id:"WRK-4", userId:"USR-11", category:"AC Technician" },
    { id:"WRK-5", userId:"USR-12", category:"Cleaning Staff" },
  ],
  complaints: [
    { id:"CMP-001", studentId:"USR-2", blockId:"BLK-1", floor:2, room:"A-201", category:"AC Issue", description:"AC not cooling properly since 2 days.", mediaUrl:null, priority:"High", status:"Completed", createdAt:"2025-03-08T09:30:00",
      timeline:[{stage:"Submitted",ts:"2025-03-08T09:30:00",by:"Priya Sharma"},{stage:"Assigned",ts:"2025-03-08T11:00:00",by:"Warden Kumar"},{stage:"Work Started",ts:"2025-03-08T14:00:00",by:"Kiran AC Tech"},{stage:"Completed",ts:"2025-03-09T10:00:00",by:"Kiran AC Tech"}]},
    { id:"CMP-002", studentId:"USR-3", blockId:"BLK-2", floor:3, room:"B-302", category:"Plumbing", description:"Leaking bathroom tap dripping all night.", mediaUrl:null, priority:"Medium", status:"In Progress", createdAt:"2025-03-10T08:00:00",
      timeline:[{stage:"Submitted",ts:"2025-03-10T08:00:00",by:"Rahul Verma"},{stage:"Assigned",ts:"2025-03-10T10:00:00",by:"Warden Meena"},{stage:"Work Started",ts:"2025-03-10T13:00:00",by:"Mohan Carpenter"}]},
    { id:"CMP-003", studentId:"USR-4", blockId:"BLK-3", floor:1, room:"C-108", category:"Water Leakage", description:"Ceiling water dripping near the window after rain.", mediaUrl:null, priority:"High", status:"Assigned", createdAt:"2025-03-11T06:00:00",
      timeline:[{stage:"Submitted",ts:"2025-03-11T06:00:00",by:"Anjali Nair"},{stage:"Assigned",ts:"2025-03-11T08:00:00",by:"Warden Singh"}]},
    { id:"CMP-004", studentId:"USR-2", blockId:"BLK-1", floor:2, room:"A-201", category:"Electricity", description:"Power socket near study desk is unresponsive.", mediaUrl:null, priority:"Low", status:"Submitted", createdAt:"2025-03-12T07:00:00",
      timeline:[{stage:"Submitted",ts:"2025-03-12T07:00:00",by:"Priya Sharma"}]},
  ],
  assignments: [
    { id:"ASN-1", complaintId:"CMP-001", workerId:"WRK-4", assignedBy:"USR-5", assignedAt:"2025-03-08T11:00:00", workerNotes:"Replaced capacitor, refilled gas." },
    { id:"ASN-2", complaintId:"CMP-002", workerId:"WRK-3", assignedBy:"USR-6", assignedAt:"2025-03-10T10:00:00", workerNotes:"Ordered replacement washer." },
    { id:"ASN-3", complaintId:"CMP-003", workerId:"WRK-2", assignedBy:"USR-7", assignedAt:"2025-03-11T08:00:00", workerNotes:"" },
  ],
  notifications: [
    { id:"NTF-1", userId:"USR-2", message:"Your complaint CMP-001 has been assigned to Kiran AC Tech.", read:true,  createdAt:"2025-03-08T11:00:00" },
    { id:"NTF-2", userId:"USR-2", message:"Your complaint CMP-001 status updated to Completed.", read:false, createdAt:"2025-03-09T10:00:00" },
    { id:"NTF-3", userId:"USR-5", message:"New complaint CMP-004 submitted by Priya Sharma.", read:false, createdAt:"2025-03-12T07:00:00" },
    { id:"NTF-4", userId:"USR-4", message:"Your complaint CMP-003 has been assigned.", read:false, createdAt:"2025-03-11T08:00:00" },
  ],
  feedback: [
    { id:"FBK-1", complaintId:"CMP-001", studentId:"USR-2", rating:5, comment:"Fixed very quickly!", createdAt:"2025-03-09T12:00:00" },
  ],
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;
const fmt = (d) => new Date(d).toLocaleString("en-IN",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
const fmtShort = (d) => new Date(d).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
const timeAgo = (d) => { const s=Math.floor((Date.now()-new Date(d))/1000); if(s<60)return`${s}s ago`; if(s<3600)return`${Math.floor(s/60)}m ago`; if(s<86400)return`${Math.floor(s/3600)}h ago`; return`${Math.floor(s/86400)}d ago`; };
const roleColor = { admin:"#2563EB", student:"#10B981", warden:"#8B5CF6", worker:"#F97316" };
const roleIcon  = { admin:"👑", student:"🎓", warden:"🛡️", worker:"🔧" };

// ─── UI ATOMS ─────────────────────────────────────────────────────────────────
const Pill = ({label,color,bg,sm=false}) => (
  <span style={{background:bg||`${color}18`,color,padding:sm?"2px 8px":"4px 12px",borderRadius:20,fontSize:sm?10:11,fontWeight:700,border:`1px solid ${color}33`,whiteSpace:"nowrap"}}>{label}</span>
);
const Btn = ({children,onClick,variant="primary",sm=false,disabled=false,icon,full=false,style={}}) => {
  const styles = {
    primary:{background:C.primary,color:"#fff",border:`1px solid ${C.primary}`},
    secondary:{background:C.card,color:C.text,border:`1px solid ${C.border}`},
    danger:{background:C.dangerBg,color:C.danger,border:`1px solid ${C.danger}33`},
    success:{background:C.successBg,color:C.success,border:`1px solid ${C.success}33`},
    ghost:{background:"transparent",color:C.textSub,border:"1px solid transparent"},
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{...styles[variant],padding:sm?"6px 12px":"8px 18px",borderRadius:C.radiusSm,fontSize:sm?12:13,fontWeight:600,cursor:disabled?"not-allowed":"pointer",display:"inline-flex",alignItems:"center",gap:6,opacity:disabled?.5:1,width:full?"100%":undefined,justifyContent:"center",transition:"all .15s",...style}}>
      {icon&&<span>{icon}</span>}{children}
    </button>
  );
};
const Input = ({label,value,onChange,type="text",placeholder="",required=false,disabled=false,hint}) => (
  <div style={{display:"flex",flexDirection:"column",gap:5}}>
    {label&&<label style={{fontSize:12,fontWeight:600,color:C.text}}>{label}{required&&<span style={{color:C.danger}}> *</span>}</label>}
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} disabled={disabled} required={required}
      style={{padding:"9px 12px",borderRadius:C.radiusSm,border:`1px solid ${C.border}`,fontSize:13,color:C.text,background:disabled?"#F8FAFC":C.card,outline:"none",width:"100%",boxSizing:"border-box"}}/>
    {hint&&<span style={{fontSize:11,color:C.textMuted}}>{hint}</span>}
  </div>
);
const Select = ({label,value,onChange,options,placeholder="Select...",required=false,disabled=false}) => (
  <div style={{display:"flex",flexDirection:"column",gap:5}}>
    {label&&<label style={{fontSize:12,fontWeight:600,color:C.text}}>{label}{required&&<span style={{color:C.danger}}> *</span>}</label>}
    <select value={value} onChange={e=>onChange(e.target.value)} disabled={disabled} required={required}
      style={{padding:"9px 12px",borderRadius:C.radiusSm,border:`1px solid ${C.border}`,fontSize:13,color:value?C.text:C.textMuted,background:C.card,outline:"none",width:"100%"}}>
      <option value="">{placeholder}</option>
      {options.map(o=>typeof o==="string"?<option key={o} value={o}>{o}</option>:<option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);
const Textarea = ({label,value,onChange,placeholder="",rows=3,required=false}) => (
  <div style={{display:"flex",flexDirection:"column",gap:5}}>
    {label&&<label style={{fontSize:12,fontWeight:600,color:C.text}}>{label}{required&&<span style={{color:C.danger}}> *</span>}</label>}
    <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows} required={required}
      style={{padding:"9px 12px",borderRadius:C.radiusSm,border:`1px solid ${C.border}`,fontSize:13,color:C.text,background:C.card,outline:"none",width:"100%",resize:"vertical",boxSizing:"border-box"}}/>
  </div>
);
const Card = ({children,style={}}) => (
  <div style={{background:C.card,borderRadius:C.radius,border:`1px solid ${C.border}`,boxShadow:C.shadow,...style}}>{children}</div>
);
const Modal = ({title,children,onClose,width=520}) => (
  <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,.45)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div style={{background:C.card,borderRadius:C.radiusLg,width:"100%",maxWidth:width,maxHeight:"90vh",overflow:"auto",boxShadow:C.shadowLg}}>
      <div style={{padding:"18px 24px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <h3 style={{margin:0,fontSize:16,fontWeight:700,color:C.text}}>{title}</h3>
        <button onClick={onClose} style={{background:"none",border:"none",fontSize:20,cursor:"pointer",color:C.textMuted,lineHeight:1}}>×</button>
      </div>
      <div style={{padding:"20px 24px"}}>{children}</div>
    </div>
  </div>
);
const Toast = ({msg}) => msg?<div style={{position:"fixed",bottom:24,right:24,background:"#0F172A",color:"#fff",padding:"12px 20px",borderRadius:C.radius,fontSize:13,fontWeight:600,zIndex:9999,boxShadow:C.shadowLg,maxWidth:340,animation:"slideUp .25s ease"}}>{msg}</div>:null;

const ConfirmDialog = ({title,message,onConfirm,onCancel,danger=true}) => (
  <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,.5)",zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
    <div style={{background:C.card,borderRadius:C.radiusLg,width:"100%",maxWidth:420,boxShadow:C.shadowLg,overflow:"hidden"}}>
      <div style={{padding:"20px 24px 0"}}>
        <div style={{width:48,height:48,borderRadius:"50%",background:danger?C.dangerBg:C.warningBg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,marginBottom:14}}>
          {danger?"🗑️":"⚠️"}
        </div>
        <div style={{fontSize:16,fontWeight:800,color:C.text,marginBottom:6}}>{title}</div>
        <div style={{fontSize:13,color:C.textSub,lineHeight:1.6,marginBottom:20}}>{message}</div>
      </div>
      <div style={{padding:"14px 24px 20px",display:"flex",gap:10,justifyContent:"flex-end",borderTop:`1px solid ${C.border}`}}>
        <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
        <Btn variant={danger?"danger":"primary"} onClick={onConfirm}>{danger?"Delete":"Confirm"}</Btn>
      </div>
    </div>
  </div>
);
function MediaLightbox({items, startIndex=0, onClose}) {
  const [idx, setIdx] = useState(startIndex);
  const current = items[idx];
  const hasPrev = idx > 0;
  const hasNext = idx < items.length - 1;

  useEffect(() => {
    const handler = (e) => {
      if(e.key === "Escape") onClose();
      if(e.key === "ArrowLeft" && hasPrev) setIdx(i => i-1);
      if(e.key === "ArrowRight" && hasNext) setIdx(i => i+1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [hasPrev, hasNext]);

  const fmtSize = (bytes) => !bytes ? "" : bytes < 1024*1024 ? `${(bytes/1024).toFixed(0)} KB` : `${(bytes/(1024*1024)).toFixed(1)} MB`;

  return (
    <div
      onClick={e => { if(e.target === e.currentTarget) onClose(); }}
      style={{position:"fixed",inset:0,background:"rgba(0,0,0,.92)",zIndex:3000,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}
    >
      {/* Top bar */}
      <div style={{position:"absolute",top:0,left:0,right:0,padding:"14px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"linear-gradient(rgba(0,0,0,.7),transparent)",zIndex:1}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:18}}>{current.type==="video"?"🎬":"🖼️"}</span>
          <div>
            <div style={{fontSize:13,fontWeight:700,color:"#fff"}}>{current.name||`Attachment ${idx+1}`}</div>
            <div style={{fontSize:11,color:"rgba(255,255,255,.6)"}}>{fmtSize(current.size)}{items.length>1&&` · ${idx+1} of ${items.length}`}</div>
          </div>
        </div>
        <button onClick={onClose} style={{background:"rgba(255,255,255,.15)",border:"1px solid rgba(255,255,255,.2)",borderRadius:8,color:"#fff",fontSize:20,cursor:"pointer",width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",lineHeight:1}}>×</button>
      </div>

      {/* Prev arrow */}
      {hasPrev&&(
        <button onClick={()=>setIdx(i=>i-1)} style={{position:"absolute",left:16,top:"50%",transform:"translateY(-50%)",background:"rgba(255,255,255,.15)",border:"1px solid rgba(255,255,255,.2)",borderRadius:10,color:"#fff",fontSize:22,cursor:"pointer",width:44,height:44,display:"flex",alignItems:"center",justifyContent:"center",zIndex:1,transition:"background .15s"}}
          onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,.28)"}
          onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,.15)"}
        >‹</button>
      )}

      {/* Main media */}
      <div style={{maxWidth:"90vw",maxHeight:"80vh",display:"flex",alignItems:"center",justifyContent:"center"}}>
        {current.type==="video"
          ? <video
              key={current.url||current}
              src={current.url||current}
              controls autoPlay
              style={{maxWidth:"90vw",maxHeight:"80vh",borderRadius:10,boxShadow:"0 8px 40px rgba(0,0,0,.6)"}}
            />
          : <img
              src={current.url||current}
              alt={current.name||"attachment"}
              style={{maxWidth:"90vw",maxHeight:"80vh",objectFit:"contain",borderRadius:10,boxShadow:"0 8px 40px rgba(0,0,0,.6)"}}
            />
        }
      </div>

      {/* Next arrow */}
      {hasNext&&(
        <button onClick={()=>setIdx(i=>i+1)} style={{position:"absolute",right:16,top:"50%",transform:"translateY(-50%)",background:"rgba(255,255,255,.15)",border:"1px solid rgba(255,255,255,.2)",borderRadius:10,color:"#fff",fontSize:22,cursor:"pointer",width:44,height:44,display:"flex",alignItems:"center",justifyContent:"center",zIndex:1,transition:"background .15s"}}
          onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,.28)"}
          onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,.15)"}
        >›</button>
      )}

      {/* Thumbnail strip (only when multiple files) */}
      {items.length > 1 && (
        <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"12px 20px 16px",background:"linear-gradient(transparent,rgba(0,0,0,.75))",display:"flex",justifyContent:"center",gap:8,flexWrap:"wrap",zIndex:1}}>
          {items.map((m,i)=>(
            <button key={m.id||i} onClick={()=>setIdx(i)}
              style={{width:52,height:40,borderRadius:6,overflow:"hidden",border:`2px solid ${i===idx?"#fff":"rgba(255,255,255,.25)"}`,cursor:"pointer",padding:0,background:"#000",flexShrink:0,transition:"border-color .15s,opacity .15s",opacity:i===idx?1:.6}}
            >
              {m.type==="video"
                ?<div style={{width:"100%",height:"100%",background:"#1e293b",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>🎬</div>
                :<img src={m.url||m} alt="" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
              }
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const Timeline = ({stages}) => (
  <div style={{display:"flex",flexDirection:"column",gap:0}}>
    {stages.map((s,i)=>(
      <div key={i} style={{display:"flex",gap:14,position:"relative"}}>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",flexShrink:0}}>
          <div style={{width:28,height:28,borderRadius:"50%",background:i===stages.length-1?C.primary:C.success,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:12,fontWeight:700,flexShrink:0}}>{i===stages.length-1?"●":"✓"}</div>
          {i<stages.length-1&&<div style={{width:2,flex:1,background:C.border,minHeight:20}}/>}
        </div>
        <div style={{paddingBottom:i<stages.length-1?16:0,paddingTop:2}}>
          <div style={{fontSize:13,fontWeight:700,color:C.text}}>{s.stage}</div>
          {s.ts&&<div style={{fontSize:11,color:C.textMuted}}>{fmt(s.ts)}</div>}
          {s.by&&<div style={{fontSize:11,color:C.textSub}}>by {s.by}</div>}
        </div>
      </div>
    ))}
  </div>
);
const StatCard = ({label,value,icon,color,sub}) => (
  <Card style={{padding:"18px 20px",position:"relative",overflow:"hidden"}}>
    <div style={{position:"absolute",right:14,top:14,fontSize:26,opacity:.1}}>{icon}</div>
    <div style={{fontSize:11,color:C.textSub,fontWeight:600,letterSpacing:.8,textTransform:"uppercase",marginBottom:6}}>{label}</div>
    <div style={{fontSize:30,fontWeight:800,color,fontFamily:"'DM Sans',sans-serif",lineHeight:1}}>{value}</div>
    {sub&&<div style={{fontSize:11,color:C.textMuted,marginTop:4}}>{sub}</div>}
  </Card>
);

// ─── PERSISTENCE HELPERS ──────────────────────────────────────────────────────
const DB_KEY = "fixflow_db_v1";

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return INIT_DB;
    const saved = JSON.parse(raw);
    // Merge: keep saved data but fill in any new top-level keys from INIT_DB
    // so future schema additions don't break old saves
    return { ...INIT_DB, ...saved };
  } catch {
    return INIT_DB;
  }
}

function saveDb(db) {
  try {
    // Strip blob: object URLs from mediaAttachments before persisting —
    // they are revoked after page reload so we only keep metadata.
    const clean = {
      ...db,
      complaints: db.complaints.map(c => ({
        ...c,
        mediaAttachments: (c.mediaAttachments||[]).map(m => ({
          ...m,
          url: m.url?.startsWith("blob:") ? null : m.url,
        })),
        mediaUrl: (c.mediaUrl||"").startsWith("blob:") ? null : c.mediaUrl,
      })),
    };
    localStorage.setItem(DB_KEY, JSON.stringify(clean));
  } catch (e) {
    console.warn("ResolveX: could not save to localStorage", e);
  }
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [db, setDb] = useState(() => loadDb());
  const [session, setSession] = useState(null);
  const [toast, setToast_] = useState("");
  const toastTimer = useRef(null);

  // Persist every db change to localStorage
  useEffect(() => { saveDb(db); }, [db]);

  const setToast = (msg) => {
    setToast_(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(()=>setToast_(""),3000);
  };

  const updateDb = (fn) => setDb(prev => { const next = { ...prev }; fn(next); return next; });

  const addNotification = (userId, message) => {
    updateDb(db => {
      db.notifications = [...db.notifications, { id:uid("NTF"), userId, message, read:false, createdAt:new Date().toISOString() }];
    });
  };

  const login = (email, password) => {
    const user = db.users.find(u=>u.email===email && u.password===password);
    if(!user) return false;
    setSession(user);
    return true;
  };
  const logout = () => setSession(null);

  const resetDb = () => {
    localStorage.removeItem(DB_KEY);
    setDb(INIT_DB);
    setSession(null);
    setToast("Database reset to defaults.");
  };

  if(!session) return <LoginPage login={login} db={db} />;

  const props = { db, setDb, updateDb, session, setSession, logout, addNotification, toast:setToast, resetDb };

  switch(session.role) {
    case "admin":   return <AdminApp   {...props} />;
    case "student": return <StudentApp {...props} />;
    case "warden":  return <WardenApp  {...props} />;
    case "worker":  return <WorkerApp  {...props} />;
    default: return null;
  }
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function LoginPage({login, db}) {
  const [email,setEmail]=useState("");
  const [pass,setPass]=useState("");
  const [err,setErr]=useState("");
  const [loading,setLoading]=useState(false);

  const demo = [
    {label:"Admin",     email:"admin@hostel.edu",   pass:"admin123",  color:C.primary},
    {label:"Student",   email:"priya@hostel.edu",   pass:"student1",  color:C.success},
    {label:"Warden",    email:"warden1@hostel.edu",  pass:"warden1",   color:C.purple},
    {label:"Worker",    email:"ravi@hostel.edu",     pass:"worker1",   color:C.orange},
  ];

  const handleLogin = () => {
    setLoading(true); setErr("");
    setTimeout(()=>{
      if(!login(email,pass)) setErr("Invalid email or password.");
      setLoading(false);
    },400);
  };

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#EFF6FF 0%,#F8FAFC 50%,#EDE9FE 100%)",display:"flex",alignItems:"center",justifyContent:"center",padding:20,fontFamily:"'DM Sans',system-ui,sans-serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap'); * { box-sizing: border-box; } @keyframes slideUp { from { transform:translateY(20px); opacity:0 } to { transform:translateY(0); opacity:1 } } @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(1.4)} }`}</style>
      <div style={{width:"100%",maxWidth:960,display:"grid",gridTemplateColumns:"1fr 1fr",gap:0,borderRadius:24,overflow:"hidden",boxShadow:"0 20px 60px rgba(37,99,235,.15)"}}>
        {/* Left Panel */}
        <div style={{background:`linear-gradient(160deg,${C.primary} 0%,#1E40AF 100%)`,padding:"48px 40px",color:"#fff",display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
          <div>
            <div style={{fontSize:28,fontWeight:800,marginBottom:6}}>🏛️ ResolveX</div>
            <div style={{fontSize:13,opacity:.8,marginBottom:40}}>Smart Complaint Resolving and Management System</div>
            <div style={{fontSize:22,fontWeight:700,lineHeight:1.4,marginBottom:12}}>Manage. Track.<br/>Resolve. Faster.</div>
            <p style={{fontSize:13,opacity:.75,lineHeight:1.7}}>A unified platform for students, wardens, workers, and admins to handle hostel complaints seamlessly with real-time updates.</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {[{icon:"🎓",label:"Students",desc:"Raise complaints instantly"},{icon:"🛡️",label:"Wardens",desc:"Manage & assign tasks"},{icon:"🔧",label:"Workers",desc:"Update work status"},{icon:"👑",label:"Admins",desc:"Full system control"}].map(r=>(
              <div key={r.label} style={{background:"rgba(255,255,255,.12)",borderRadius:10,padding:"10px 14px"}}>
                <div style={{fontSize:18,marginBottom:2}}>{r.icon}</div>
                <div style={{fontSize:12,fontWeight:700}}>{r.label}</div>
                <div style={{fontSize:10,opacity:.7}}>{r.desc}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Right Panel */}
        <div style={{background:C.card,padding:"48px 40px",display:"flex",flexDirection:"column",justifyContent:"center"}}>
          <h2 style={{margin:"0 0 6px",fontSize:22,fontWeight:800,color:C.text}}>Welcome back</h2>
          <p style={{margin:"0 0 28px",fontSize:13,color:C.textSub}}>Sign in to your account</p>
          <div style={{display:"flex",flexDirection:"column",gap:14,marginBottom:20}}>
            <Input label="Email Address" value={email} onChange={setEmail} type="email" placeholder="you@hostel.edu" required />
            <Input label="Password" value={pass} onChange={setPass} type="password" placeholder="••••••••" required />
            {err&&<div style={{fontSize:12,color:C.danger,background:C.dangerBg,padding:"8px 12px",borderRadius:6}}>{err}</div>}
            <Btn onClick={handleLogin} disabled={loading} full>{loading?"Signing in…":"Sign In"}</Btn>
          </div>
          <div style={{marginTop:4}}>
            <div style={{fontSize:11,color:C.textMuted,marginBottom:10,textAlign:"center"}}>Quick Demo Login</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              {demo.map(d=>(
                <button key={d.label} onClick={()=>{setEmail(d.email);setPass(d.pass);}} style={{padding:"8px",border:`1px solid ${d.color}33`,borderRadius:8,background:`${d.color}08`,cursor:"pointer",textAlign:"center",fontSize:12,fontWeight:600,color:d.color}}>
                  {roleIcon[d.label.toLowerCase()]} {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SHELL LAYOUT ─────────────────────────────────────────────────────────────
function Shell({session, logout, db, children, navItems, activePage, setPage, resetDb}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const notifs = db.notifications.filter(n=>n.userId===session.id).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  const unread = notifs.filter(n=>!n.read).length;

  return (
    <div style={{display:"flex",minHeight:"100vh",background:C.bg,fontFamily:"'DM Sans',system-ui,sans-serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap'); * { box-sizing: border-box; } @keyframes slideUp { from { transform:translateY(20px); opacity:0 } to { transform:translateY(0); opacity:1 } } ::-webkit-scrollbar{width:5px;height:5px} ::-webkit-scrollbar-track{background:transparent} ::-webkit-scrollbar-thumb{background:#CBD5E1;border-radius:3px}`}</style>
      {/* Sidebar */}
      <div style={{width:230,background:C.card,borderRight:`1px solid ${C.border}`,display:"flex",flexDirection:"column",position:"fixed",top:0,left:0,height:"100vh",zIndex:100}}>
        <div style={{padding:"20px 16px 14px",borderBottom:`1px solid ${C.border}`}}>
          <div style={{fontSize:17,fontWeight:800,color:C.primary}}>🏛️ ResolveX</div>
          <div style={{fontSize:10,color:C.textMuted,marginTop:1}}>Complaint Management</div>
        </div>
        <div style={{padding:"12px 8px",flex:1,overflowY:"auto"}}>
          {navItems.map(item=>(
            <button key={item.id} onClick={()=>setPage(item.id)} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:C.radiusSm,border:"none",cursor:"pointer",marginBottom:2,background:activePage===item.id?`${C.primary}12`:C.card,color:activePage===item.id?C.primary:C.textSub,fontWeight:activePage===item.id?700:500,fontSize:13,textAlign:"left",transition:"all .15s"}}>
              <span style={{fontSize:16,width:20,textAlign:"center"}}>{item.icon}</span>
              {item.label}
              {item.badge?<span style={{marginLeft:"auto",background:C.danger,color:"#fff",borderRadius:20,padding:"0 6px",fontSize:10,fontWeight:700,minWidth:16,textAlign:"center"}}>{item.badge}</span>:null}
            </button>
          ))}
        </div>
        <div style={{padding:"12px 16px",borderTop:`1px solid ${C.border}`}}>
          <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:2}}>{session.name}</div>
          <div style={{fontSize:10,color:C.textMuted,marginBottom:10}}>{session.email}</div>
          <Pill label={session.role.toUpperCase()} color={roleColor[session.role]} sm />
          <br/><br/>
          <button onClick={logout} style={{fontSize:12,color:C.danger,background:"none",border:"none",cursor:"pointer",padding:0}}>← Sign out</button>
          {session.role==="admin"&&resetDb&&(
            <div style={{marginTop:10,paddingTop:10,borderTop:`1px solid ${C.border}`}}>
              <button onClick={()=>setConfirmReset(true)} style={{fontSize:11,color:C.textMuted,background:"none",border:`1px solid ${C.border}`,borderRadius:6,cursor:"pointer",padding:"5px 10px",width:"100%",display:"flex",alignItems:"center",gap:6,transition:"all .15s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.danger;e.currentTarget.style.color=C.danger;}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.color=C.textMuted;}}
              >
                🗄️ Reset Database
              </button>
            </div>
          )}
        </div>
      </div>
      {/* Main */}
      <div style={{marginLeft:230,flex:1,display:"flex",flexDirection:"column"}}>
        {/* Topbar */}
        <div style={{background:C.card,borderBottom:`1px solid ${C.border}`,padding:"0 24px",height:56,display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,position:"sticky",top:0,zIndex:50}}>
          <div style={{fontSize:11,color:C.textMuted,display:"flex",alignItems:"center",gap:6}}>
            <span style={{width:7,height:7,borderRadius:"50%",background:C.success,display:"inline-block"}}/>
            Data saved locally
          </div>
          <div style={{position:"relative"}}>
            <button onClick={()=>setNotifOpen(v=>!v)} style={{background:"none",border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 10px",cursor:"pointer",fontSize:16,position:"relative"}}>
              🔔 {unread>0&&<span style={{position:"absolute",top:-4,right:-4,background:C.danger,color:"#fff",borderRadius:"50%",width:16,height:16,fontSize:9,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center"}}>{unread}</span>}
            </button>
            {notifOpen&&<NotifPanel notifs={notifs} onClose={()=>setNotifOpen(false)} db={db} session={session}/>}
          </div>
        </div>
        <div style={{padding:24,flex:1}}>{children}</div>
      </div>
      {confirmReset&&(
        <ConfirmDialog
          title="Reset entire database?"
          message="This will wipe all users, complaints, assignments and notifications — restoring factory defaults. This cannot be undone."
          danger
          onConfirm={()=>{resetDb();setConfirmReset(false);}}
          onCancel={()=>setConfirmReset(false)}
        />
      )}
    </div>
  );
}

function NotifPanel({notifs,onClose,db,session}) {
  return (
    <div style={{position:"absolute",right:0,top:"calc(100% + 8px)",width:340,background:C.card,borderRadius:C.radius,boxShadow:C.shadowLg,border:`1px solid ${C.border}`,zIndex:200,overflow:"hidden"}}>
      <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span style={{fontSize:13,fontWeight:700}}>Notifications</span>
        <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:C.textMuted}}>×</button>
      </div>
      <div style={{maxHeight:320,overflowY:"auto"}}>
        {notifs.length===0?<div style={{padding:"24px 16px",textAlign:"center",color:C.textMuted,fontSize:13}}>No notifications</div>:
        notifs.map(n=>(
          <div key={n.id} style={{padding:"12px 16px",borderBottom:`1px solid ${C.border}`,background:n.read?"transparent":"#EFF6FF"}}>
            <div style={{fontSize:12,color:C.text,lineHeight:1.5}}>{n.message}</div>
            <div style={{fontSize:10,color:C.textMuted,marginTop:3}}>{timeAgo(n.createdAt)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── COMPLAINT CARD (minimal — status lives in detail modal only) ────────────
function StatusBadge({status}) {
  const sm = STATUS_META[status] || STATUS_META.Submitted;
  return (
    <span style={{display:"inline-flex",alignItems:"center",gap:5,background:sm.bg,color:sm.color,
      padding:"4px 11px",borderRadius:20,fontSize:11,fontWeight:700,border:`1px solid ${sm.color}33`,whiteSpace:"nowrap"}}>
      <span style={{width:7,height:7,borderRadius:"50%",background:sm.color,display:"inline-block",flexShrink:0}}/>
      {sm.label}
    </span>
  );
}

function MiniProgress({status}) {
  const mapped = ["Work Started","In Progress","Waiting for Materials"].includes(status)?"In Progress":status;
  const idx = STATUS_PIPELINE.indexOf(mapped);
  const pct = idx<0 ? (["Completed","Closed"].includes(status)?100:0) : Math.round((idx/(STATUS_PIPELINE.length-1))*100);
  const sm = STATUS_META[status]||STATUS_META.Submitted;
  return (
    <div style={{display:"flex",alignItems:"center",gap:8}}>
      <div style={{flex:1,height:4,background:C.border,borderRadius:4,overflow:"hidden"}}>
        <div style={{height:"100%",background:sm.color,borderRadius:4,width:`${pct}%`,transition:"width .6s ease"}}/>
      </div>
      <span style={{fontSize:10,color:sm.color,fontWeight:700,minWidth:28,textAlign:"right"}}>{pct}%</span>
    </div>
  );
}

function ComplaintCard({c, db, onClick}) {
  const block   = db.blocks.find(b=>b.id===c.blockId);
  const student = db.users.find(u=>u.id===c.studentId);
  const pm      = PRIORITY_META[c.priority]||PRIORITY_META.Medium;

  return (
    <div onClick={onClick} style={{
      background:C.card, borderRadius:C.radius, border:`1px solid ${C.border}`,
      boxShadow:C.shadow, cursor:"pointer", overflow:"hidden",
      transition:"box-shadow .2s, transform .15s",
    }}
      onMouseEnter={e=>{e.currentTarget.style.boxShadow=C.shadowMd; e.currentTarget.style.transform="translateY(-2px)";}}
      onMouseLeave={e=>{e.currentTarget.style.boxShadow=C.shadow;   e.currentTarget.style.transform="";}}>

      {/* Top accent strip — priority color */}
      <div style={{height:3,background:pm.color}}/>

      <div style={{padding:"14px 16px"}}>
        {/* Row 1: icon + title + priority pill */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8,gap:8}}>
          <div style={{display:"flex",alignItems:"center",gap:8,minWidth:0}}>
            <span style={{fontSize:18,flexShrink:0}}>{CAT_ICONS[c.category]||"📋"}</span>
            <div style={{minWidth:0}}>
              <div style={{fontSize:13,fontWeight:800,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.category}</div>
              <div style={{fontSize:10,color:C.textMuted,marginTop:1}}>#{c.id}</div>
            </div>
          </div>
          <Pill label={c.priority} color={pm.color} bg={pm.bg} sm/>
        </div>

        {/* Row 2: student + location */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"4px 12px",marginBottom:8}}>
          <div style={{display:"flex",alignItems:"center",gap:5,minWidth:0}}>
            <span style={{fontSize:11,flexShrink:0}}>🎓</span>
            <span style={{fontSize:11,color:C.textSub,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{student?.name||"—"}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:5,minWidth:0}}>
            <span style={{fontSize:11,flexShrink:0}}>🏢</span>
            <span style={{fontSize:11,color:C.textSub,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{block?.name||"—"} · Rm {c.room}</span>
          </div>
        </div>

        {/* Row 3: description excerpt */}
        <div style={{fontSize:11,color:C.textSub,lineHeight:1.55,marginBottom:12,
          overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"}}>
          {c.description}
        </div>

        {/* Row 4: progress bar + date */}
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{flex:1}}><MiniProgress status={c.status}/></div>
          <span style={{fontSize:10,color:C.textMuted,flexShrink:0,whiteSpace:"nowrap"}}>{timeAgo(c.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}

// ─── COMPLAINT DETAIL MODAL ─────────────────────────────────────────────────
function ComplaintDetail({c, db, session, onClose, onUpdate, role, addNotification, toast}) {
  const [assignWorkerId, setAssignWorkerId] = useState("");
  const [fbRating,  setFbRating]  = useState(0);
  const [fbComment, setFbComment] = useState("");
  const [workerNote,setWorkerNote]= useState("");
  const [updating,  setUpdating]  = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null); // null = closed

  const block      = db.blocks.find(b=>b.id===c.blockId);
  const assignment = db.assignments.find(a=>a.complaintId===c.id);
  const worker     = assignment ? db.workers.find(w=>w.id===assignment.workerId) : null;
  const workerUser = worker     ? db.users.find(u=>u.id===worker.userId)        : null;
  const student    = db.users.find(u=>u.id===c.studentId);
  const existingFb = db.feedback.find(f=>f.complaintId===c.id);
  const sm  = STATUS_META[c.status] || STATUS_META.Submitted;
  const allMedia = c.mediaAttachments?.length ? c.mediaAttachments : c.mediaUrl ? [{id:"legacy",url:c.mediaUrl,type:"image",name:"attachment"}] : [];
  const pm  = PRIORITY_META[c.priority] || PRIORITY_META.Medium;
  const blockWorkers = db.workers.filter(w=>{ const u=db.users.find(u=>u.id===w.userId); return u&&u.blockId===c.blockId; });
  const suggestedCat = CAT_WORKER_MAP[c.category];

  // PUT /complaints/:id/status
  const pushStatus = (newStatus, notes="") => {
    if(updating) return;
    setUpdating(true);
    setTimeout(()=>{
      const ts = new Date().toISOString();
      onUpdate({
        complaints: db.complaints.map(comp=> comp.id!==c.id ? comp : {
          ...comp,
          status: newStatus,
          timeline: [...comp.timeline, { stage:newStatus, ts, by:session.name }],
        }),
        ...(notes && assignment ? {
          assignments: db.assignments.map(a=> a.complaintId===c.id ? {...a, workerNotes:notes} : a)
        } : {}),
      });
      addNotification(c.studentId, `Your complaint #${c.id} status updated to: ${newStatus}.`);
      const wardenOfBlock = db.users.find(u=>u.role==="warden"&&u.blockId===c.blockId);
      if(wardenOfBlock) addNotification(wardenOfBlock.id, `Complaint #${c.id} — status changed to ${newStatus} by ${session.name}.`);
      toast(`Status updated to "${newStatus}"`);
      setUpdating(false);
      onClose();
    }, 350);
  };

  const handleAssign = () => {
    if(!assignWorkerId) return;
    const isReassign = !!assignment;
    const asnId = uid("ASN");
    const newAssignments = isReassign
      ? db.assignments.map(a=> a.complaintId===c.id ? {...a, workerId:assignWorkerId, assignedBy:session.id, assignedAt:new Date().toISOString(), workerNotes:""} : a)
      : [...db.assignments, {id:asnId, complaintId:c.id, workerId:assignWorkerId, assignedBy:session.id, assignedAt:new Date().toISOString(), workerNotes:""}];
    onUpdate({
      complaints: db.complaints.map(comp=> comp.id!==c.id ? comp : {
        ...comp, status:"Assigned",
        timeline:[...comp.timeline,{stage:"Assigned",ts:new Date().toISOString(),by:session.name+(isReassign?" (Reassigned)":"")}],
      }),
      assignments: newAssignments,
    });
    const wrkUser = db.users.find(u=>u.id===db.workers.find(w=>w.id===assignWorkerId)?.userId);
    if(wrkUser) addNotification(wrkUser.id, `${isReassign?"Reassigned":"New"} task: ${c.category} in Room ${c.room} (${block?.name})`);
    addNotification(c.studentId, `Your complaint #${c.id} has been ${isReassign?"reassigned":"assigned"} to a worker.`);
    toast(isReassign?"Worker reassigned!":"Worker assigned successfully!");
    onClose();
  };

  const handleFeedback = () => {
    if(!fbRating) return;
    onUpdate({ feedback:[...db.feedback,{id:uid("FBK"),complaintId:c.id,studentId:session.id,rating:fbRating,comment:fbComment,createdAt:new Date().toISOString()}]});
    toast("Thank you for your feedback!"); onClose();
  };

  // Pipeline progress
  const pipelineIdx  = STATUS_PIPELINE.findIndex(s=> s===c.status||(s==="In Progress"&&["Work Started","In Progress","Waiting for Materials"].includes(c.status)));
  const isResolved   = ["Completed","Closed"].includes(c.status);
  const isWorkerDone = isResolved;

  // Worker action buttons definition
  const workerActions = [
    { label:"▶ Start Work",              status:"Work Started",          variant:"secondary", disabled: c.status!=="Assigned" },
    { label:"⚙ Mark In Progress",        status:"In Progress",           variant:"secondary", disabled: !["Work Started","Assigned"].includes(c.status) },
    { label:"📦 Waiting for Materials",   status:"Waiting for Materials", variant:"secondary", disabled: !["Work Started","In Progress","Assigned"].includes(c.status) },
    { label:"✅ Mark Completed",          status:"Completed",             variant:"success",   disabled: !["Work Started","In Progress","Waiting for Materials","Assigned"].includes(c.status) },
  ];

  return (
    <>
    <Modal title="" onClose={onClose} width={700}>
      {/* ═══ HEADER HERO ═══ */}
      <div style={{background:`linear-gradient(135deg,${sm.color}18,${sm.color}06)`,
        border:`1px solid ${sm.color}28`,borderRadius:C.radius,padding:"18px 20px",marginBottom:20,
        display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <div style={{width:44,height:44,borderRadius:12,background:sm.color,
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0,
            boxShadow:`0 4px 12px ${sm.color}40`}}>
            {CAT_ICONS[c.category]||"📋"}
          </div>
          <div>
            <div style={{fontSize:17,fontWeight:800,color:C.text,marginBottom:3}}>{c.category}</div>
            <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
              <span style={{fontSize:11,color:C.textMuted}}>#{c.id}</span>
              <span style={{color:C.border}}>·</span>
              <StatusBadge status={c.status}/>
              <Pill label={c.priority} color={pm.color} bg={pm.bg} sm/>
            </div>
          </div>
        </div>
        <div style={{fontSize:11,color:C.textSub,textAlign:"right"}}>
          <div>Submitted</div>
          <div style={{fontWeight:700,color:C.text}}>{fmtShort(c.createdAt)}</div>
        </div>
      </div>

      {/* ═══ PIPELINE PROGRESS ═══ */}
      <div style={{background:C.bg,borderRadius:C.radius,padding:"16px 20px",marginBottom:20}}>
        <div style={{fontSize:10,fontWeight:700,color:C.textMuted,textTransform:"uppercase",letterSpacing:.9,marginBottom:16}}>Complaint Progress</div>
        <div style={{display:"flex",alignItems:"flex-start",position:"relative",paddingBottom:8}}>
          <div style={{position:"absolute",top:14,left:"12.5%",right:"12.5%",height:3,background:C.border,borderRadius:4,zIndex:0}}/>
          <div style={{position:"absolute",top:14,left:"12.5%",height:3,borderRadius:4,zIndex:1,
            background:`linear-gradient(90deg,${sm.color},${sm.color}bb)`,
            width:`${isResolved?75:Math.max(0,(pipelineIdx/(STATUS_PIPELINE.length-1))*75)}%`,
            transition:"width .7s ease"}}/>
          {STATUS_PIPELINE.map((stage,i)=>{
            const done    = isResolved||(pipelineIdx>=0&&i<=pipelineIdx);
            const current = !isResolved&&i===pipelineIdx;
            const tsEntry = c.timeline.filter(t=>t.stage===stage||(stage==="In Progress"&&["Work Started","In Progress","Waiting for Materials"].includes(t.stage))).slice(-1)[0];
            return (
              <div key={stage} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6,position:"relative",zIndex:2}}>
                <div style={{width:30,height:30,borderRadius:"50%",
                  background:done?sm.color:C.card,
                  border:`3px solid ${done?sm.color:C.border}`,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:11,fontWeight:800,color:done?"#fff":C.textMuted,
                  boxShadow:current?`0 0 0 5px ${sm.color}25`:"none",
                  transition:"all .35s"}}>
                  {done?"✓":i+1}
                </div>
                <div style={{textAlign:"center",maxWidth:68}}>
                  <div style={{fontSize:10,fontWeight:700,color:done?sm.color:C.textMuted,lineHeight:1.3}}>{stage}</div>
                  {tsEntry&&<div style={{fontSize:9,color:C.textMuted,marginTop:2}}>{timeAgo(tsEntry.ts)}</div>}
                </div>
                {current&&<div style={{position:"absolute",top:-5,right:-3,width:9,height:9,borderRadius:"50%",background:sm.color,animation:"pulse 1.5s infinite"}}/>}
              </div>
            );
          })}
        </div>
        {["Waiting for Materials","Work Started","Reopened","Under Review"].includes(c.status)&&(
          <div style={{marginTop:12,display:"flex",alignItems:"center",gap:8,padding:"7px 12px",background:sm.bg,borderRadius:8,border:`1px solid ${sm.color}28`}}>
            <span style={{width:8,height:8,borderRadius:"50%",background:sm.color,display:"inline-block",flexShrink:0,animation:"pulse 2s infinite"}}/>
            <span style={{fontSize:11,color:sm.color,fontWeight:600}}>Currently: {sm.label}</span>
          </div>
        )}
      </div>

      {/* ═══ DETAILS GRID ═══ */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
        {/* Student */}
        <div style={{background:C.bg,borderRadius:C.radiusSm,padding:"12px 14px",border:`1px solid ${C.border}`}}>
          <div style={{fontSize:10,color:C.textMuted,fontWeight:700,textTransform:"uppercase",letterSpacing:.7,marginBottom:6}}>Student</div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:32,height:32,borderRadius:"50%",background:C.primaryLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:800,color:C.primary,flexShrink:0}}>
              {(student?.name||"?").charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{fontSize:13,fontWeight:700,color:C.text}}>{student?.name||"Unknown"}</div>
              {student?.regNo&&<div style={{fontSize:10,color:C.textMuted}}>{student.regNo}</div>}
            </div>
          </div>
        </div>
        {/* Location */}
        <div style={{background:C.bg,borderRadius:C.radiusSm,padding:"12px 14px",border:`1px solid ${C.border}`}}>
          <div style={{fontSize:10,color:C.textMuted,fontWeight:700,textTransform:"uppercase",letterSpacing:.7,marginBottom:6}}>Location</div>
          <div style={{fontSize:13,fontWeight:700,color:C.text}}>🏢 {block?.name||"—"}</div>
          <div style={{fontSize:11,color:C.textSub,marginTop:2}}>Room {c.room} · Floor {c.floor}</div>
        </div>
        {/* Assigned Worker */}
        <div style={{background: workerUser?"#EFF6FF":C.bg,borderRadius:C.radiusSm,padding:"12px 14px",border:`1px solid ${workerUser?C.primary+"33":C.border}`}}>
          <div style={{fontSize:10,color:C.textMuted,fontWeight:700,textTransform:"uppercase",letterSpacing:.7,marginBottom:6}}>Assigned Worker</div>
          {workerUser
            ?<div style={{display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:32,height:32,borderRadius:"50%",background:C.primary,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:800,flexShrink:0}}>
                  {workerUser.name.charAt(0)}
                </div>
                <div>
                  <div style={{fontSize:13,fontWeight:700,color:C.primary}}>{workerUser.name}</div>
                  <div style={{fontSize:10,color:C.textSub}}>🔧 {worker?.category}</div>
                </div>
              </div>
            :<div style={{fontSize:12,color:C.textMuted,fontStyle:"italic",paddingTop:4}}>Not yet assigned</div>
          }
        </div>
        {/* Media Attachments */}
        <div style={{background:C.bg,borderRadius:C.radiusSm,padding:"12px 14px",border:`1px solid ${C.border}`}}>
          <div style={{fontSize:10,color:C.textMuted,fontWeight:700,textTransform:"uppercase",letterSpacing:.7,marginBottom:6}}>
            Proof Media {allMedia.length>0&&<span style={{color:C.primary,fontWeight:700}}>({allMedia.length} file{allMedia.length>1?"s":""})</span>}
          </div>
          {allMedia.length>0
            ?(
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(72px,1fr))",gap:6}}>
                {allMedia.map((m,i)=>(
                  <button key={m.id||i} onClick={()=>setLightboxIdx(i)}
                    title={m.type==="video"?"Click to play video":"Click to view image"}
                    style={{padding:0,border:`2px solid ${C.border}`,borderRadius:7,overflow:"hidden",cursor:"pointer",background:"#000",position:"relative",transition:"border-color .15s,transform .15s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor=C.primary;e.currentTarget.style.transform="scale(1.04)";}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.transform="";}}
                  >
                    {m.type==="video"
                      ?<div style={{width:"100%",height:60,background:"#1e293b",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2}}>
                        <span style={{fontSize:20}}>🎬</span>
                        <span style={{fontSize:8,color:"rgba(255,255,255,.6)",fontWeight:600}}>VIDEO</span>
                      </div>
                      :<img src={m.url||m} alt={m.name||"attachment"} style={{width:"100%",height:60,objectFit:"cover",display:"block"}}/>
                    }
                    <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0)",display:"flex",alignItems:"center",justifyContent:"center",transition:"background .15s"}}
                      onMouseEnter={e=>e.currentTarget.style.background="rgba(0,0,0,.3)"}
                      onMouseLeave={e=>e.currentTarget.style.background="rgba(0,0,0,0)"}
                    >
                      <span style={{fontSize:14,opacity:0,transition:"opacity .15s",pointerEvents:"none"}}
                        ref={el=>{if(el){el.parentElement.onmouseenter=()=>el.style.opacity=1;el.parentElement.onmouseleave=()=>el.style.opacity=0;}}}
                      >{m.type==="video"?"▶":"🔍"}</span>
                    </div>
                    <div style={{position:"absolute",bottom:0,left:0,right:0,background:"rgba(0,0,0,.55)",padding:"2px 4px"}}>
                      <div style={{fontSize:8,color:"#fff",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.name||`File ${i+1}`}</div>
                    </div>
                  </button>
                ))}
                {allMedia.length>1&&(
                  <button onClick={()=>setLightboxIdx(0)}
                    style={{height:60,borderRadius:7,border:`2px dashed ${C.border}`,background:C.bg,cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2,transition:"border-color .15s,background .15s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor=C.primary;e.currentTarget.style.background=C.primaryLight;}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.background=C.bg;}}
                  >
                    <span style={{fontSize:14}}>🖼️</span>
                    <span style={{fontSize:9,color:C.textSub,fontWeight:600}}>View All</span>
                  </button>
                )}
              </div>
            )
            :<div style={{display:"flex",alignItems:"center",gap:8,color:C.textMuted}}>
              <span style={{fontSize:18}}>📎</span>
              <span style={{fontSize:11,fontStyle:"italic"}}>No attachments</span>
            </div>
          }
        </div>
      </div>

      {/* ═══ DESCRIPTION ═══ */}
      <div style={{background:C.bg,borderRadius:C.radiusSm,padding:"12px 16px",marginBottom:16,border:`1px solid ${C.border}`}}>
        <div style={{fontSize:10,color:C.textMuted,fontWeight:700,textTransform:"uppercase",letterSpacing:.7,marginBottom:6}}>Description</div>
        <div style={{fontSize:13,color:C.text,lineHeight:1.75}}>{c.description}</div>
      </div>

      {/* Worker notes (if any) */}
      {assignment?.workerNotes&&(
        <div style={{background:"#FFF7ED",border:"1px solid #F9731630",borderRadius:C.radiusSm,padding:"10px 14px",marginBottom:16}}>
          <div style={{fontSize:10,color:"#F97316",fontWeight:700,textTransform:"uppercase",letterSpacing:.7,marginBottom:4}}>Worker Notes</div>
          <div style={{fontSize:12,color:C.text,lineHeight:1.65}}>{assignment.workerNotes}</div>
        </div>
      )}

      {/* ═══ WORKER ACTIONS (role=worker) ═══ */}
      {role==="worker"&&(
        <div style={{background:"#F0FDF4",border:"1px solid #10B98130",borderRadius:C.radius,padding:"16px 18px",marginBottom:16}}>
          <div style={{fontSize:12,fontWeight:700,color:C.success,marginBottom:12,display:"flex",alignItems:"center",gap:6}}>
            <span>⚙️</span> Update Work Status
            {isWorkerDone&&<span style={{fontSize:11,color:C.textMuted,fontWeight:400,marginLeft:4}}>— task completed</span>}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:isWorkerDone?0:12}}>
            {workerActions.map(a=>(
              <button key={a.status}
                disabled={a.disabled||updating||isWorkerDone}
                onClick={()=>pushStatus(a.status, workerNote)}
                style={{
                  padding:"10px 12px",borderRadius:C.radiusSm,fontSize:12,fontWeight:700,cursor:(a.disabled||updating||isWorkerDone)?"not-allowed":"pointer",
                  border:`1.5px solid ${a.status==="Completed"?C.success+"66":a.disabled||isWorkerDone?C.border:C.primary+"44"}`,
                  background: c.status===a.status ? sm.bg : (a.disabled||isWorkerDone?"#F8FAFC":"#fff"),
                  color: c.status===a.status ? sm.color : (a.disabled||isWorkerDone?C.textMuted:a.status==="Completed"?C.success:C.primary),
                  transition:"all .15s",display:"flex",alignItems:"center",justifyContent:"center",gap:5,
                  boxShadow: c.status===a.status?`0 0 0 2px ${sm.color}33`:"none",
                  opacity:(a.disabled||isWorkerDone)?0.5:1,
                }}>
                {c.status===a.status&&<span style={{width:6,height:6,borderRadius:"50%",background:sm.color,display:"inline-block"}}/>}
                {a.label}
              </button>
            ))}
          </div>
          {!isWorkerDone&&(
            <div>
              <label style={{fontSize:11,fontWeight:600,color:C.textSub,display:"block",marginBottom:4}}>Add a work note (optional)</label>
              <textarea value={workerNote} onChange={e=>setWorkerNote(e.target.value)}
                placeholder="Describe what was done, materials used, issues found..."
                rows={2} style={{width:"100%",padding:"8px 10px",borderRadius:C.radiusSm,border:`1px solid ${C.border}`,
                  fontSize:12,color:C.text,background:"#fff",outline:"none",resize:"vertical",boxSizing:"border-box"}}/>
            </div>
          )}
        </div>
      )}

      {/* ═══ WARDEN: ASSIGN / REASSIGN ═══ */}
      {role==="warden"&&["Submitted","Assigned","Reopened"].includes(c.status)&&(
        <div style={{background:"#F5F3FF",border:"1px solid #8B5CF630",borderRadius:C.radius,padding:"16px 18px",marginBottom:16}}>
          <div style={{fontSize:12,fontWeight:700,color:C.purple,marginBottom:12}}>
            {workerUser?"🔄 Reassign Worker":"👷 Assign Worker"}
          </div>
          {blockWorkers.length===0
            ?<div style={{fontSize:12,color:C.danger,background:C.dangerBg,padding:"10px 12px",borderRadius:8}}>
                ⚠️ No workers in this block. Ask admin to add workers first.
              </div>
            :<div style={{display:"flex",flexDirection:"column",gap:10}}>
              {workerUser&&(
                <div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 12px",background:"#fff",borderRadius:8,border:`1px solid ${C.border}`}}>
                  <div style={{width:28,height:28,borderRadius:"50%",background:C.purple,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800}}>{workerUser.name.charAt(0)}</div>
                  <div>
                    <div style={{fontSize:12,fontWeight:700,color:C.text}}>Currently: {workerUser.name}</div>
                    <div style={{fontSize:10,color:C.textSub}}>{worker?.category}</div>
                  </div>
                </div>
              )}
              <Select label="Select New Worker" value={assignWorkerId} onChange={setAssignWorkerId}
                options={blockWorkers.map(w=>{const u=db.users.find(u=>u.id===w.userId);return{value:w.id,label:`${u?.name||"?"} (${w.category})${w.category===suggestedCat?" ⭐":""}`};})}
                placeholder="Choose worker..."/>
              <Btn onClick={handleAssign} disabled={!assignWorkerId}>{workerUser?"Reassign Worker":"Assign Worker"}</Btn>
            </div>
          }
        </div>
      )}

      {/* ═══ STUDENT: FEEDBACK ═══ */}
      {role==="student"&&c.status==="Completed"&&!existingFb&&(
        <div style={{background:C.successBg,border:`1px solid ${C.success}33`,borderRadius:C.radius,padding:"16px 18px",marginBottom:16}}>
          <div style={{fontSize:12,fontWeight:700,color:C.success,marginBottom:10}}>⭐ Rate this Resolution</div>
          <div style={{display:"flex",gap:8,marginBottom:10}}>
            {[1,2,3,4,5].map(n=>(
              <button key={n} onClick={()=>setFbRating(n)} style={{fontSize:26,background:"none",border:"none",cursor:"pointer",
                opacity:n<=fbRating?1:.2,transition:"opacity .15s, transform .1s",
                transform:n<=fbRating?"scale(1.15)":"scale(1)"}}>⭐</button>
            ))}
          </div>
          <Textarea label="Comment (optional)" value={fbComment} onChange={setFbComment} rows={2} placeholder="How was the service?"/>
          <div style={{marginTop:10}}><Btn onClick={handleFeedback} disabled={!fbRating}>Submit Feedback</Btn></div>
        </div>
      )}
      {existingFb&&(
        <div style={{background:C.successBg,border:`1px solid ${C.success}33`,borderRadius:C.radiusSm,padding:"12px 14px",marginBottom:16}}>
          <div style={{fontSize:11,color:C.success,fontWeight:700,marginBottom:4}}>✅ Your Feedback</div>
          <div style={{fontSize:18}}>{"⭐".repeat(existingFb.rating)}</div>
          {existingFb.comment&&<div style={{fontSize:12,color:C.textSub,marginTop:4}}>{existingFb.comment}</div>}
        </div>
      )}

      {/* ═══ ACTIVITY LOG / TIMELINE ═══ */}
      <div style={{borderTop:`2px solid ${C.border}`,paddingTop:16}}>
        <div style={{fontSize:10,fontWeight:700,color:C.textMuted,textTransform:"uppercase",letterSpacing:.9,marginBottom:14}}>Activity Log</div>
        <div style={{display:"flex",flexDirection:"column",gap:0}}>
          {[...c.timeline].reverse().map((s,i,arr)=>{
            const meta = STATUS_META[s.stage]||STATUS_META.Submitted;
            const isLatest = i===0;
            return (
              <div key={i} style={{display:"flex",gap:14,position:"relative",paddingBottom:i<arr.length-1?16:0}}>
                {i<arr.length-1&&<div style={{position:"absolute",left:13,top:26,bottom:0,width:2,background:C.border,borderRadius:2}}/>}
                <div style={{width:28,height:28,borderRadius:"50%",flexShrink:0,marginTop:1,
                  background:isLatest?meta.color:"#fff",
                  border:`2px solid ${isLatest?meta.color:C.border}`,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:11,fontWeight:800,color:isLatest?"#fff":C.textMuted}}>
                  {isLatest?"●":"✓"}
                </div>
                <div style={{paddingTop:3}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginBottom:2}}>
                    <span style={{fontSize:12,fontWeight:700,color:isLatest?meta.color:C.text}}>{s.stage}</span>
                    <StatusBadge status={s.stage}/>
                  </div>
                  <div style={{fontSize:10,color:C.textMuted}}>
                    {s.by&&<span>by {s.by} · </span>}
                    {timeAgo(s.ts)} &nbsp;·&nbsp; {fmt(s.ts)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
    {lightboxIdx!==null&&allMedia.length>0&&(
      <MediaLightbox items={allMedia} startIndex={lightboxIdx} onClose={()=>setLightboxIdx(null)}/>
    )}
    </>
  );
}

// ─── ADMIN APP ────────────────────────────────────────────────────────────────
function AdminApp({db,updateDb,session,logout,addNotification,toast,resetDb}) {
  const [page,setPage]=useState("dashboard");
  const [detail,setDetail]=useState(null);

  const navItems = [
    {id:"dashboard",icon:"📊",label:"Dashboard"},
    {id:"blocks",icon:"🏢",label:"Block Management"},
    {id:"users",icon:"👥",label:"User Management"},
    {id:"complaints",icon:"📋",label:"All Complaints"},
  ];

  const onUpdate = (changes) => updateDb(db=>Object.assign(db,changes));

  return (
    <Shell session={session} logout={logout} db={db} navItems={navItems} activePage={page} setPage={setPage} resetDb={resetDb}>
      {page==="dashboard"&&<AdminDashboard db={db} setDetail={setDetail}/>}
      {page==="blocks"&&<BlockManagement db={db} updateDb={updateDb} toast={toast}/>}
      {page==="users"&&<UserManagement db={db} updateDb={updateDb} toast={toast}/>}
      {page==="complaints"&&<ComplaintsTable db={db} complaints={db.complaints} session={session} setDetail={setDetail}/>}
      {detail&&<ComplaintDetail c={detail} db={db} session={session} onClose={()=>setDetail(null)} onUpdate={onUpdate} role="admin" addNotification={addNotification} toast={toast}/>}
    </Shell>
  );
}

function AdminDashboard({db,setDetail}) {
  const total=db.complaints.length;
  const pending=db.complaints.filter(c=>!["Completed","Closed"].includes(c.status)).length;
  const completed=db.complaints.filter(c=>["Completed","Closed"].includes(c.status)).length;
  const emergency=db.complaints.filter(c=>c.priority==="Emergency"||c.priority==="High").length;

  const blockStats = db.blocks.map(b=>({
    block:b,
    total:db.complaints.filter(c=>c.blockId===b.id).length,
    pending:db.complaints.filter(c=>c.blockId===b.id&&!["Completed","Closed"].includes(c.status)).length,
  }));

  return (
    <div>
      <PageHeader title="Smart Complaint Resolving and Management System" sub="System overview and statistics — Admin Dashboard"/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:24}}>
        <StatCard label="Total Complaints" value={total} icon="📋" color={C.primary}/>
        <StatCard label="Pending" value={pending} icon="⏳" color={C.warning}/>
        <StatCard label="Completed" value={completed} icon="✅" color={C.success}/>
        <StatCard label="High Priority" value={emergency} icon="🚨" color={C.danger}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:24}}>
        <Card style={{padding:20}}>
          <div style={{fontSize:13,fontWeight:700,marginBottom:14}}>Block-wise Complaints</div>
          {blockStats.map(bs=>(
            <div key={bs.block.id} style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
              <div style={{fontSize:12,color:C.text,fontWeight:600,width:100,flexShrink:0}}>{bs.block.name}</div>
              <div style={{flex:1,height:8,background:C.bg,borderRadius:4,overflow:"hidden"}}>
                <div style={{height:"100%",background:C.primary,borderRadius:4,width:`${Math.round((bs.total/Math.max(total,1))*100)}%`,transition:"width .5s"}}/>
              </div>
              <div style={{fontSize:12,fontWeight:700,color:C.text,width:24,textAlign:"right"}}>{bs.total}</div>
              <Pill label={`${bs.pending} open`} color={C.warning} sm/>
            </div>
          ))}
        </Card>
        <Card style={{padding:20}}>
          <div style={{fontSize:13,fontWeight:700,marginBottom:14}}>Status Breakdown</div>
          {Object.entries(STATUS_META).map(([status,meta])=>{
            const cnt=db.complaints.filter(c=>c.status===status).length;
            if(!cnt) return null;
            return (
              <div key={status} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{width:8,height:8,borderRadius:"50%",background:meta.color}}/>
                  <span style={{fontSize:12,color:C.text}}>{status}</span>
                </div>
                <Pill label={cnt} color={meta.color} bg={meta.bg} sm/>
              </div>
            );
          })}
        </Card>
      </div>
      <Card style={{padding:20}}>
        <div style={{fontSize:13,fontWeight:700,marginBottom:14}}>Recent Complaints</div>
        <ComplaintsTable db={db} complaints={db.complaints.slice(-5).reverse()} session={{role:"admin"}} setDetail={setDetail} compact/>
      </Card>
    </div>
  );
}

function BlockManagement({db,updateDb,toast}) {
  const [showAdd,setShowAdd]=useState(false);
  const [editing,setEditing]=useState(null);
  const [form,setForm]=useState({name:"",floors:4,roomsPerFloor:15});

  const save = () => {
    if(!form.name.trim()) return;
    if(editing) {
      updateDb(db=>{db.blocks=db.blocks.map(b=>b.id===editing.id?{...b,...form}:b);});
      toast("Block updated!");
    } else {
      updateDb(db=>{db.blocks=[...db.blocks,{id:uid("BLK"),name:form.name,floors:Number(form.floors),roomsPerFloor:Number(form.roomsPerFloor)}];});
      toast("Block added!");
    }
    setShowAdd(false);setEditing(null);setForm({name:"",floors:4,roomsPerFloor:15});
  };
  const del = (id) => {
    if(!window.confirm("Delete this block?")) return;
    updateDb(db=>{db.blocks=db.blocks.filter(b=>b.id!==id);});
    toast("Block deleted.");
  };

  return (
    <div>
      <PageHeader title="Block Management" sub="Add, edit or remove hostel blocks" action={<Btn onClick={()=>setShowAdd(true)} icon="➕">Add Block</Btn>}/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:14}}>
        {db.blocks.map(b=>{
          const complaints=db.complaints.filter(c=>c.blockId===b.id).length;
          const users=db.users.filter(u=>u.blockId===b.id).length;
          return (
            <Card key={b.id} style={{padding:20}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                <div>
                  <div style={{fontSize:15,fontWeight:700,color:C.text}}>{b.name}</div>
                  <div style={{fontSize:11,color:C.textMuted}}>{b.id}</div>
                </div>
                <div style={{display:"flex",gap:6}}>
                  <Btn sm variant="secondary" onClick={()=>{setEditing(b);setForm({name:b.name,floors:b.floors,roomsPerFloor:b.roomsPerFloor});setShowAdd(true);}}>Edit</Btn>
                  <Btn sm variant="danger" onClick={()=>del(b.id)}>Del</Btn>
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                {[{l:"Floors",v:b.floors,c:C.primary},{l:"Rooms/Floor",v:b.roomsPerFloor,c:C.purple},{l:"Users",v:users,c:C.success}].map(s=>(
                  <div key={s.l} style={{textAlign:"center",background:C.bg,borderRadius:8,padding:"8px 4px"}}>
                    <div style={{fontSize:16,fontWeight:800,color:s.c}}>{s.v}</div>
                    <div style={{fontSize:9,color:C.textMuted}}>{s.l}</div>
                  </div>
                ))}
              </div>
              <div style={{marginTop:10,fontSize:11,color:C.textSub}}>{complaints} complaints</div>
            </Card>
          );
        })}
      </div>
      {showAdd&&(
        <Modal title={editing?"Edit Block":"Add New Block"} onClose={()=>{setShowAdd(false);setEditing(null);}}>
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <Input label="Block Name" value={form.name} onChange={v=>setForm(f=>({...f,name:v}))} placeholder="e.g. Alpha Block" required/>
            <Input label="Number of Floors" value={form.floors} onChange={v=>setForm(f=>({...f,floors:v}))} type="number"/>
            <Input label="Rooms per Floor" value={form.roomsPerFloor} onChange={v=>setForm(f=>({...f,roomsPerFloor:v}))} type="number"/>
            <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
              <Btn variant="secondary" onClick={()=>{setShowAdd(false);setEditing(null);}}>Cancel</Btn>
              <Btn onClick={save}>{editing?"Save Changes":"Add Block"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function UserManagement({db,updateDb,toast}) {
  const [filter,setFilter]=useState("all");
  const [showAdd,setShowAdd]=useState(false);
  const [editUser,setEditUser]=useState(null);
  const [confirmDelete,setConfirmDelete]=useState(null); // user to delete
  const BLANK={name:"",email:"",password:"pass123",role:"student",blockId:"",regNo:"",floor:"",room:"",workerCat:""};
  const [form,setForm]=useState(BLANK);
  const [editForm,setEditForm]=useState(null);

  const filtered = db.users.filter(u=>filter==="all"||u.role===filter);

  // ── Add new user ──
  const save = () => {
    if(!form.name.trim()||!form.email.trim()) { toast("Name and email are required."); return; }
    const newId_ = uid("USR");
    updateDb(db=>{
      db.users=[...db.users,{
        id:newId_,name:form.name,email:form.email,password:form.password,
        role:form.role,blockId:form.blockId||null,regNo:form.regNo||null,
        floor:form.role==="student"?(Number(form.floor)||null):null,
        room:form.role==="student"?(form.room||null):null,
      }];
      if(form.role==="worker"&&form.workerCat)
        db.workers=[...db.workers,{id:uid("WRK"),userId:newId_,category:form.workerCat}];
    });
    toast("User added!"); setShowAdd(false); setForm(BLANK);
  };

  // ── Open edit modal ──
  const openEdit = (u) => {
    const wrkData=db.workers.find(w=>w.userId===u.id);
    setEditForm({
      name:u.name, email:u.email, password:u.password,
      role:u.role, blockId:u.blockId||"", regNo:u.regNo||"",
      floor:u.floor||"", room:u.room||"",
      workerCat:wrkData?.category||"",
    });
    setEditUser(u);
  };

  // ── PUT /users/:id  — save edits ──
  const saveEdit = () => {
    if(!editForm.name.trim()||!editForm.email.trim()) { toast("Name and email are required."); return; }
    const prevRole=editUser.role;
    const nextRole=editForm.role;
    updateDb(db=>{
      db.users=db.users.map(u=>u.id===editUser.id?{
        ...u,
        name:editForm.name, email:editForm.email, password:editForm.password,
        role:nextRole, blockId:editForm.blockId||null,
        regNo:nextRole==="student"?(editForm.regNo||null):null,
        floor:nextRole==="student"?(Number(editForm.floor)||null):null,
        room:nextRole==="student"?(editForm.room||null):null,
      }:u);
      if(prevRole==="worker"&&nextRole!=="worker")
        db.workers=db.workers.filter(w=>w.userId!==editUser.id);
      if(nextRole==="worker"&&editForm.workerCat) {
        const existing=db.workers.find(w=>w.userId===editUser.id);
        if(existing) db.workers=db.workers.map(w=>w.userId===editUser.id?{...w,category:editForm.workerCat}:w);
        else db.workers=[...db.workers,{id:uid("WRK"),userId:editUser.id,category:editForm.workerCat}];
      }
      if(prevRole==="worker"&&nextRole==="worker"&&editForm.workerCat) {
        db.workers=db.workers.map(w=>w.userId===editUser.id?{...w,category:editForm.workerCat}:w);
      }
    });
    toast("User updated successfully!"); setEditUser(null); setEditForm(null);
  };

  // ── DELETE /users/:id — with cascade + admin protection ──
  const requestDelete = (u) => {
    if(u.role==="admin") { toast("⚠️ Admin accounts cannot be deleted."); return; }
    setConfirmDelete(u);
  };

  const confirmDeleteUser = () => {
    const u = confirmDelete;
    if(!u) return;
    // Check user still exists
    const exists = db.users.find(x=>x.id===u.id);
    if(!exists) { toast("User not found."); setConfirmDelete(null); return; }
    try {
      updateDb(db=>{
        // 1. Remove worker record
        const workerRecord = db.workers.find(w=>w.userId===u.id);
        if(workerRecord) {
          // Remove assignments for this worker
          db.assignments = db.assignments.filter(a=>a.workerId!==workerRecord.id);
        }
        db.workers = db.workers.filter(w=>w.userId!==u.id);
        // 2. Remove complaints raised by this user and their related data
        const userComplaintIds = db.complaints.filter(c=>c.studentId===u.id).map(c=>c.id);
        if(userComplaintIds.length>0) {
          db.assignments = db.assignments.filter(a=>!userComplaintIds.includes(a.complaintId));
          db.feedback    = db.feedback.filter(f=>!userComplaintIds.includes(f.complaintId));
          db.complaints  = db.complaints.filter(c=>!userComplaintIds.includes(c.id));
        }
        // 3. Remove notifications for this user
        db.notifications = db.notifications.filter(n=>n.userId!==u.id);
        // 4. Remove user
        db.users = db.users.filter(x=>x.id!==u.id);
      });
      toast(`✅ User "${u.name}" deleted successfully.`);
    } catch(e) {
      toast("❌ Error deleting user. Please try again.");
    }
    setConfirmDelete(null);
  };

  const ef=(k)=>(v)=>setEditForm(f=>({...f,[k]:v}));
  const ff=(k)=>(v)=>setForm(f=>({...f,[k]:v}));

  return (
    <div>
      <PageHeader title="Smart Complaint Resolving and Management System" sub="Manage all system users" action={<Btn icon="➕" onClick={()=>{setForm(BLANK);setShowAdd(true);}}>Add User</Btn>}/>
      <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        {["all","admin","student","warden","worker"].map(r=>(
          <button key={r} onClick={()=>setFilter(r)} style={{padding:"6px 14px",borderRadius:20,border:`1px solid ${filter===r?C.primary:C.border}`,background:filter===r?C.primaryLight:C.card,color:filter===r?C.primary:C.textSub,fontSize:12,fontWeight:600,cursor:"pointer"}}>
            {r==="all"?"All":r.charAt(0).toUpperCase()+r.slice(1)+"s"}
          </button>
        ))}
      </div>
      <Card>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead>
              <tr style={{borderBottom:`1px solid ${C.border}`,background:C.bg}}>
                {["Name","Email","Role","Block","Details","Actions"].map(h=><th key={h} style={{padding:"10px 14px",textAlign:"left",fontSize:11,fontWeight:700,color:C.textSub,whiteSpace:"nowrap"}}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {filtered.map(u=>{
                const block=db.blocks.find(b=>b.id===u.blockId);
                const wrkData=db.workers.find(w=>w.userId===u.id);
                return (
                  <tr key={u.id} style={{borderBottom:`1px solid ${C.border}`,transition:"background .1s"}} onMouseEnter={e=>e.currentTarget.style.background=C.bg} onMouseLeave={e=>e.currentTarget.style.background=""}>
                    <td style={{padding:"10px 14px"}}>
                      <div style={{fontSize:13,fontWeight:700,color:C.text}}>{roleIcon[u.role]} {u.name}</div>
                      <div style={{fontSize:10,color:C.textMuted}}>{u.id}</div>
                    </td>
                    <td style={{padding:"10px 14px",fontSize:12,color:C.textSub}}>{u.email}</td>
                    <td style={{padding:"10px 14px"}}>
                      <Pill label={u.role} color={roleColor[u.role]} sm/>
                      {wrkData&&<div style={{fontSize:10,color:C.orange,marginTop:3,fontWeight:600}}>{wrkData.category}</div>}
                    </td>
                    <td style={{padding:"10px 14px",fontSize:12,color:C.textSub}}>{block?.name||"—"}</td>
                    <td style={{padding:"10px 14px",fontSize:11,color:C.textSub}}>
                      {u.role==="student"&&<><div>Reg: {u.regNo||"—"}</div><div>Room: {u.room||"—"} · Floor {u.floor||"—"}</div></>}
                      {u.role==="worker"&&<div>{wrkData?.category||"—"}</div>}
                      {(u.role==="warden"||u.role==="admin")&&<div style={{color:C.textMuted,fontStyle:"italic"}}>{u.role}</div>}
                    </td>
                    <td style={{padding:"10px 14px"}}>
                      <div style={{display:"flex",gap:6}}>
                        <Btn sm variant="secondary" onClick={()=>openEdit(u)} icon="✏️">Edit</Btn>
                        {u.role==="admin"
                          ?<Btn sm variant="ghost" disabled title="Admin accounts cannot be deleted" style={{cursor:"not-allowed",opacity:.4}}>Delete</Btn>
                          :<Btn sm variant="danger" onClick={()=>requestDelete(u)}>Delete</Btn>
                        }
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ── Add User Modal ── */}
      {showAdd&&(
        <Modal title="Add New User" onClose={()=>setShowAdd(false)} width={560}>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <Input label="Full Name" value={form.name} onChange={ff("name")} required placeholder="e.g. Priya Sharma"/>
              <Input label="Email" value={form.email} onChange={ff("email")} type="email" required placeholder="user@hostel.edu"/>
            </div>
            <Input label="Password" value={form.password} onChange={ff("password")} type="password" required/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <Select label="Role" value={form.role} onChange={ff("role")} options={["admin","student","warden","worker"]}/>
              <Select label="Assigned Block" value={form.blockId} onChange={ff("blockId")} options={db.blocks.map(b=>({value:b.id,label:b.name}))} placeholder="Select block..."/>
            </div>
            {form.role==="student"&&(
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
                <Input label="Registration No." value={form.regNo} onChange={ff("regNo")} placeholder="REG2024001"/>
                <Input label="Floor" value={form.floor} onChange={ff("floor")} type="number" placeholder="2"/>
                <Input label="Room Number" value={form.room} onChange={ff("room")} placeholder="A-201"/>
              </div>
            )}
            {form.role==="worker"&&<Select label="Worker Category" value={form.workerCat} onChange={ff("workerCat")} options={WORKER_CATS} placeholder="Select category..."/>}
            <div style={{display:"flex",gap:8,justifyContent:"flex-end",marginTop:4}}>
              <Btn variant="secondary" onClick={()=>setShowAdd(false)}>Cancel</Btn>
              <Btn onClick={save}>Add User</Btn>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Edit User Modal ── */}
      {editUser&&editForm&&(
        <Modal title={`Edit User — ${editUser.name}`} onClose={()=>{setEditUser(null);setEditForm(null);}} width={580}>
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            {/* Header badge */}
            <div style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",background:C.bg,borderRadius:C.radiusSm}}>
              <span style={{fontSize:22}}>{roleIcon[editUser.role]}</span>
              <div>
                <div style={{fontSize:12,fontWeight:700,color:C.text}}>{editUser.id}</div>
                <div style={{fontSize:11,color:C.textMuted}}>Editing existing user — all fields are pre-filled</div>
              </div>
            </div>

            {/* Basic Info */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <Input label="Full Name" value={editForm.name} onChange={ef("name")} required/>
              <Input label="Email" value={editForm.email} onChange={ef("email")} type="email" required/>
            </div>
            <Input label="Password" value={editForm.password} onChange={ef("password")} type="password" hint="Leave unchanged to keep current password"/>

            {/* Role & Block */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <Select label="Role" value={editForm.role} onChange={ef("role")} options={["admin","student","warden","worker"]}/>
              <Select label="Assigned Block" value={editForm.blockId} onChange={ef("blockId")} options={db.blocks.map(b=>({value:b.id,label:b.name}))} placeholder="No block assigned"/>
            </div>

            {/* Role-specific fields */}
            {editForm.role==="student"&&(
              <div style={{padding:"14px",background:`${C.success}08`,border:`1px solid ${C.success}22`,borderRadius:C.radiusSm}}>
                <div style={{fontSize:11,fontWeight:700,color:C.success,marginBottom:10,textTransform:"uppercase",letterSpacing:.8}}>Student Details</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
                  <Input label="Registration No." value={editForm.regNo} onChange={ef("regNo")} placeholder="REG2024001"/>
                  <Input label="Floor" value={editForm.floor} onChange={ef("floor")} type="number" placeholder="2"/>
                  <Input label="Room Number" value={editForm.room} onChange={ef("room")} placeholder="A-201"/>
                </div>
              </div>
            )}
            {editForm.role==="worker"&&(
              <div style={{padding:"14px",background:`${C.orange}08`,border:`1px solid ${C.orange}22`,borderRadius:C.radiusSm}}>
                <div style={{fontSize:11,fontWeight:700,color:C.orange,marginBottom:10,textTransform:"uppercase",letterSpacing:.8}}>Worker Details</div>
                <Select label="Worker Category" value={editForm.workerCat} onChange={ef("workerCat")} options={WORKER_CATS} placeholder="Select category..." required/>
              </div>
            )}
            {editForm.role==="warden"&&(
              <div style={{padding:"10px 14px",background:`${C.purple}08`,border:`1px solid ${C.purple}22`,borderRadius:C.radiusSm,fontSize:12,color:C.purple,fontWeight:600}}>
                🛡️ Warden — ensure a block is assigned above so they can manage it.
              </div>
            )}

            {/* Role-change warning */}
            {editForm.role!==editUser.role&&(
              <div style={{padding:"10px 14px",background:C.warningBg,border:`1px solid ${C.warning}44`,borderRadius:C.radiusSm,fontSize:12,color:C.warning,fontWeight:600}}>
                ⚠️ Role changed from <strong>{editUser.role}</strong> → <strong>{editForm.role}</strong>. Related records will be updated automatically.
              </div>
            )}

            <div style={{display:"flex",gap:8,justifyContent:"flex-end",marginTop:4,paddingTop:12,borderTop:`1px solid ${C.border}`}}>
              <Btn variant="secondary" onClick={()=>{setEditUser(null);setEditForm(null);}}>Cancel</Btn>
              <Btn onClick={saveEdit} icon="💾">Save Changes</Btn>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Delete Confirmation Dialog ── */}
      {confirmDelete&&(
        <ConfirmDialog
          title={`Delete "${confirmDelete.name}"?`}
          message={`This will permanently remove this ${confirmDelete.role} account along with all their associated complaints, assignments, and notifications. This action cannot be undone.`}
          onConfirm={confirmDeleteUser}
          onCancel={()=>setConfirmDelete(null)}
          danger
        />
      )}
    </div>
  );
}

// ─── STUDENT APP ──────────────────────────────────────────────────────────────
function StudentApp({db,updateDb,session,logout,addNotification,toast}) {
  const [page,setPage]=useState("dashboard");
  const [detail,setDetail]=useState(null);

  const myComplaints=db.complaints.filter(c=>c.studentId===session.id);
  const pending=myComplaints.filter(c=>!["Completed","Closed"].includes(c.status)).length;

  const navItems=[
    {id:"dashboard",icon:"🏠",label:"Dashboard"},
    {id:"raise",icon:"➕",label:"New Complaint"},
    {id:"history",icon:"📋",label:"My Complaints",badge:pending||undefined},
  ];

  const onUpdate=(changes)=>updateDb(db=>Object.assign(db,changes));

  return (
    <Shell session={session} logout={logout} db={db} navItems={navItems} activePage={page} setPage={setPage} resetDb={null}>
      {page==="dashboard"&&<StudentDashboard db={db} session={session} setPage={setPage} setDetail={setDetail}/>}
      {page==="raise"&&<RaiseComplaint db={db} updateDb={updateDb} session={session} addNotification={addNotification} toast={toast} onDone={()=>setPage("history")}/>}
      {page==="history"&&(
        <div>
          <PageHeader title="My Complaints" sub="All your submitted complaints with live status"/>
          {myComplaints.length===0
            ?<Card style={{padding:40,textAlign:"center"}}><div style={{fontSize:32,marginBottom:8}}>📭</div><div style={{fontSize:13,color:C.textMuted}}>No complaints yet. Use + New Complaint to get started.</div></Card>
            :<ComplaintsTable db={db} complaints={myComplaints} session={session} setDetail={setDetail} view="cards"/>
          }
        </div>
      )}
      {detail&&<ComplaintDetail c={detail} db={db} session={session} onClose={()=>setDetail(null)} onUpdate={onUpdate} role="student" addNotification={addNotification} toast={toast}/>}
    </Shell>
  );
}

function StudentDashboard({db,session,setPage,setDetail}) {
  const block=db.blocks.find(b=>b.id===session.blockId);
  const myC=db.complaints.filter(c=>c.studentId===session.id);
  const pending=myC.filter(c=>!["Completed","Closed"].includes(c.status)).length;
  const recent=myC.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,3);

  return (
    <div>
      <div style={{background:`linear-gradient(135deg,${C.primary},${C.primaryDark})`,borderRadius:C.radiusLg,padding:"24px 28px",color:"#fff",marginBottom:24}}>
        <div style={{fontSize:18,fontWeight:800,marginBottom:4}}>Welcome back, {session.name.split(" ")[0]}! 👋</div>
        <div style={{fontSize:13,opacity:.85}}>{block?.name||"Hostel"} · Room {session.room} · {session.regNo}</div>
        <div style={{marginTop:16}}>
          <Btn onClick={()=>setPage("raise")} style={{background:"#fff",color:C.primary}}>+ Raise New Complaint</Btn>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:24}}>
        <StatCard label="Total Raised" value={myC.length} icon="📋" color={C.primary}/>
        <StatCard label="Pending" value={pending} icon="⏳" color={C.warning}/>
        <StatCard label="Completed" value={myC.filter(c=>["Completed","Closed"].includes(c.status)).length} icon="✅" color={C.success}/>
      </div>
      {recent.length>0&&(
        <Card style={{padding:20}}>
          <div style={{fontSize:13,fontWeight:700,marginBottom:14}}>Recent Complaints</div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {recent.map(c=><ComplaintCard key={c.id} c={c} db={db} onClick={()=>setDetail(c)} role="student"/>)}
          </div>
        </Card>
      )}
    </div>
  );
}

function MediaUploader({mediaFiles, setMediaFiles, toast}) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const MAX_FILES = 5;
  const MAX_SIZE_MB = 20;
  const ACCEPTED = ["image/jpeg","image/png","image/gif","image/webp","video/mp4","video/quicktime","video/webm"];

  const processFiles = (rawFiles) => {
    const remaining = MAX_FILES - mediaFiles.length;
    if(remaining <= 0) { toast(`Maximum ${MAX_FILES} files allowed.`); return; }
    const toAdd = [];
    Array.from(rawFiles).slice(0, remaining).forEach(file => {
      if(!ACCEPTED.includes(file.type)) { toast(`"${file.name}" is not a supported format.`); return; }
      if(file.size > MAX_SIZE_MB * 1024 * 1024) { toast(`"${file.name}" exceeds ${MAX_SIZE_MB}MB limit.`); return; }
      const objectUrl = URL.createObjectURL(file);
      toAdd.push({ id: uid("MED"), file, objectUrl, type: file.type.startsWith("video/") ? "video" : "image", name: file.name, size: file.size });
    });
    if(toAdd.length) setMediaFiles(prev => [...prev, ...toAdd]);
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    processFiles(e.dataTransfer.files);
  };

  const removeFile = (id) => {
    setMediaFiles(prev => {
      const item = prev.find(f => f.id === id);
      if(item) URL.revokeObjectURL(item.objectUrl);
      return prev.filter(f => f.id !== id);
    });
  };

  const fmtSize = (bytes) => bytes < 1024*1024 ? `${(bytes/1024).toFixed(0)} KB` : `${(bytes/(1024*1024)).toFixed(1)} MB`;

  return (
    <div>
      <label style={{fontSize:12,fontWeight:600,color:C.text,display:"block",marginBottom:6}}>
        📎 Proof Media <span style={{fontWeight:400,color:C.textMuted}}>(optional — images or videos, up to {MAX_FILES} files, {MAX_SIZE_MB}MB each)</span>
      </label>

      {/* Drop Zone */}
      {mediaFiles.length < MAX_FILES && (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          style={{
            border: `2px dashed ${dragOver ? C.primary : C.border}`,
            borderRadius: C.radius,
            background: dragOver ? C.primaryLight : C.bg,
            padding: "22px 16px",
            textAlign: "center",
            cursor: "pointer",
            transition: "all .2s",
          }}
        >
          <div style={{fontSize:28,marginBottom:6}}>{dragOver ? "⬇️" : "📂"}</div>
          <div style={{fontSize:13,fontWeight:600,color: dragOver ? C.primary : C.text,marginBottom:3}}>
            {dragOver ? "Drop files here" : "Click to upload or drag & drop"}
          </div>
          <div style={{fontSize:11,color:C.textMuted}}>JPG, PNG, GIF, WEBP, MP4, MOV, WEBM</div>
          <input ref={inputRef} type="file" accept={ACCEPTED.join(",")} multiple style={{display:"none"}}
            onChange={e => { processFiles(e.target.files); e.target.value=""; }}/>
        </div>
      )}

      {/* Preview Grid */}
      {mediaFiles.length > 0 && (
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))",gap:10,marginTop:10}}>
          {mediaFiles.map(item => (
            <div key={item.id} style={{position:"relative",borderRadius:C.radiusSm,overflow:"hidden",border:`1px solid ${C.border}`,background:C.bg}}>
              {item.type === "image"
                ? <img src={item.objectUrl} alt={item.name} style={{width:"100%",height:90,objectFit:"cover",display:"block"}}/>
                : (
                  <div style={{width:"100%",height:90,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:4,background:"#0f172a10"}}>
                    <video src={item.objectUrl} style={{width:"100%",height:90,objectFit:"cover"}} muted/>
                    <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",fontSize:22,pointerEvents:"none"}}>▶️</div>
                  </div>
                )
              }
              <div style={{padding:"4px 6px",background:"rgba(255,255,255,.92)",position:"absolute",bottom:0,left:0,right:0}}>
                <div style={{fontSize:9,color:C.textSub,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.name}</div>
                <div style={{fontSize:9,color:C.textMuted}}>{fmtSize(item.size)}</div>
              </div>
              <button onClick={() => removeFile(item.id)}
                style={{position:"absolute",top:4,right:4,width:20,height:20,borderRadius:"50%",background:"rgba(239,68,68,.9)",color:"#fff",border:"none",cursor:"pointer",fontSize:11,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",lineHeight:1}}>
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RaiseComplaint({db,updateDb,session,addNotification,toast,onDone}) {
  const block=db.blocks.find(b=>b.id===session.blockId);
  const [form,setForm]=useState({floor:session.floor||"",room:session.room||"",category:"",description:"",priority:"Medium"});
  const [mediaFiles, setMediaFiles] = useState([]);
  const [submitting,setSubmitting]=useState(false);

  const f=(k)=>(v)=>setForm(p=>({...p,[k]:v}));

  const submit=()=>{
    if(!form.category||!form.description.trim()) { toast("Please fill all required fields."); return; }
    setSubmitting(true);
    setTimeout(()=>{
      const id=uid("CMP");
      // Store object URLs as mediaUrls (in a real app these would be uploaded to storage)
      const mediaAttachments = mediaFiles.map(m => ({ id: m.id, url: m.objectUrl, type: m.type, name: m.name, size: m.size }));
      const newC={
        id, studentId:session.id, blockId:session.blockId, floor:form.floor, room:form.room,
        category:form.category, description:form.description,
        mediaUrl: mediaAttachments.length > 0 ? mediaAttachments[0].url : null,
        mediaAttachments,
        priority:form.priority, status:"Submitted",
        createdAt:new Date().toISOString(),
        timeline:[{stage:"Submitted",ts:new Date().toISOString(),by:session.name}]
      };
      updateDb(db=>{db.complaints=[...db.complaints,newC];});
      const warden=db.users.find(u=>u.role==="warden"&&u.blockId===session.blockId);
      if(warden) addNotification(warden.id,`New complaint #${id} submitted by ${session.name}: ${form.category}${mediaAttachments.length>0?" (with "+mediaAttachments.length+" attachment"+(mediaAttachments.length>1?"s":"")+")":""}`);
      toast("Complaint submitted successfully!"); setSubmitting(false); onDone();
    },600);
  };

  return (
    <div style={{maxWidth:580}}>
      <PageHeader title="Raise a Complaint" sub="Submit a new maintenance request"/>
      <Card style={{padding:24}}>
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Input label="Your Name" value={session.name} onChange={()=>{}} disabled/>
            <Input label="Registration No." value={session.regNo||""} onChange={()=>{}} disabled/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Input label="Block" value={block?.name||""} onChange={()=>{}} disabled/>
            <Input label="Room Number" value={form.room} onChange={f("room")} required/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Input label="Floor" value={form.floor} onChange={f("floor")} type="number" required/>
            <Select label="Priority" value={form.priority} onChange={f("priority")} options={["Low","Medium","High","Emergency"]}/>
          </div>
          <Select label="Category" value={form.category} onChange={f("category")} options={CATEGORIES.map(c=>({value:c,label:`${CAT_ICONS[c]||"📋"} ${c}`}))} required placeholder="Select category..."/>
          <Textarea label="Description" value={form.description} onChange={f("description")} placeholder="Describe the issue in detail..." rows={4} required/>
          <MediaUploader mediaFiles={mediaFiles} setMediaFiles={setMediaFiles} toast={toast}/>
          <Btn onClick={submit} disabled={submitting} full>{submitting?"Submitting…":"Submit Complaint"}</Btn>
        </div>
      </Card>
    </div>
  );
}

// ─── WARDEN APP ───────────────────────────────────────────────────────────────
function WardenApp({db,updateDb,session,logout,addNotification,toast}) {
  const [page,setPage]=useState("dashboard");
  const [detail,setDetail]=useState(null);

  const myC=db.complaints.filter(c=>c.blockId===session.blockId);
  const newC=myC.filter(c=>c.status==="Submitted").length;

  const navItems=[
    {id:"dashboard",icon:"📊",label:"Dashboard"},
    {id:"complaints",icon:"📋",label:"Complaints",badge:newC||undefined},
    {id:"workers",icon:"🔧",label:"My Workers"},
  ];

  const onUpdate=(changes)=>updateDb(db=>Object.assign(db,changes));

  return (
    <Shell session={session} logout={logout} db={db} navItems={navItems} activePage={page} setPage={setPage} resetDb={null}>
      {page==="dashboard"&&<WardenDashboard db={db} session={session} setDetail={setDetail} setPage={setPage}/>}
      {page==="complaints"&&(
        <div>
          <PageHeader title="Block Complaints" sub={`All complaints for ${db.blocks.find(b=>b.id===session.blockId)?.name||""}`}/>
          <ComplaintsTable db={db} complaints={myC} session={session} setDetail={setDetail}/>
        </div>
      )}

      {page==="workers"&&<WorkersList db={db} blockId={session.blockId}/>}
      {detail&&<ComplaintDetail c={detail} db={db} session={session} onClose={()=>setDetail(null)} onUpdate={onUpdate} role="warden" addNotification={addNotification} toast={toast}/>}
    </Shell>
  );
}

function WardenDashboard({db,session,setDetail,setPage}) {
  const block=db.blocks.find(b=>b.id===session.blockId);
  const myC=db.complaints.filter(c=>c.blockId===session.blockId);
  const pending=myC.filter(c=>c.status==="Submitted").length;
  const inProgress=myC.filter(c=>["Assigned","Work Started","In Progress"].includes(c.status)).length;
  const completed=myC.filter(c=>["Completed","Closed"].includes(c.status)).length;

  return (
    <div>
      <div style={{background:`linear-gradient(135deg,${C.purple},#6D28D9)`,borderRadius:C.radiusLg,padding:"20px 24px",color:"#fff",marginBottom:20}}>
        <div style={{fontSize:16,fontWeight:800,marginBottom:2}}>Welcome, Warden {session.name.split(" ").slice(-1)[0]}! 🛡️</div>
        <div style={{fontSize:12,opacity:.85}}>{block?.name} · {pending} new complaints awaiting assignment</div>
        <div style={{marginTop:14}}>
          <Btn onClick={()=>setPage("complaints")} style={{background:"rgba(255,255,255,.15)",color:"#fff",border:"1px solid rgba(255,255,255,.3)"}}>📋 View All Complaints</Btn>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:24}}>
        <StatCard label="Total" value={myC.length} icon="📋" color={C.primary}/>
        <StatCard label="New / Pending" value={pending} icon="🆕" color={C.danger}/>
        <StatCard label="In Progress" value={inProgress} icon="🔄" color={C.warning}/>
        <StatCard label="Completed" value={completed} icon="✅" color={C.success}/>
      </div>
      <Card style={{padding:20}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div style={{fontSize:13,fontWeight:700}}>Pending Assignment</div>
          {pending>0&&<Btn sm onClick={()=>setPage("complaints")}>View All →</Btn>}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
          {myC.filter(c=>c.status==="Submitted").map(c=><ComplaintCard key={c.id} c={c} db={db} onClick={()=>setDetail(c)} role="warden"/>)}
          {myC.filter(c=>c.status==="Submitted").length===0&&<div style={{color:C.textMuted,fontSize:13}}>No pending complaints! 🎉</div>}
        </div>
      </Card>
    </div>
  );
}


function WorkersList({db,blockId}) {
  const blockWorkers=db.workers.filter(w=>{const u=db.users.find(u=>u.id===w.userId);return u?.blockId===blockId;});
  return (
    <div>
      <PageHeader title="Block Workers" sub="Workers assigned to your block"/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:14}}>
        {blockWorkers.map(w=>{
          const u=db.users.find(u=>u.id===w.userId);
          const assigned=db.assignments.filter(a=>a.workerId===w.id);
          const active=assigned.filter(a=>{const c=db.complaints.find(c=>c.id===a.complaintId);return c&&!["Completed","Closed"].includes(c.status);}).length;
          const done=assigned.filter(a=>{const c=db.complaints.find(c=>c.id===a.complaintId);return c&&["Completed","Closed"].includes(c.status);}).length;
          return (
            <Card key={w.id} style={{padding:18}}>
              <div style={{fontSize:28,marginBottom:8}}>{w.category==="Electrician"?"⚡":w.category==="Plumber"?"🔧":w.category==="Carpenter"?"🪵":w.category==="AC Technician"?"❄️":"🧹"}</div>
              <div style={{fontSize:14,fontWeight:700,marginBottom:2}}>{u?.name||"Unknown"}</div>
              <Pill label={w.category} color={C.orange} sm/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginTop:12}}>
                <div style={{textAlign:"center",background:C.bg,borderRadius:6,padding:8}}>
                  <div style={{fontSize:16,fontWeight:800,color:C.warning}}>{active}</div>
                  <div style={{fontSize:10,color:C.textMuted}}>Active</div>
                </div>
                <div style={{textAlign:"center",background:C.bg,borderRadius:6,padding:8}}>
                  <div style={{fontSize:16,fontWeight:800,color:C.success}}>{done}</div>
                  <div style={{fontSize:10,color:C.textMuted}}>Done</div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ─── WORKER APP ───────────────────────────────────────────────────────────────
function WorkerApp({db,updateDb,session,logout,addNotification,toast}) {
  const [page,setPage]=useState("tasks");
  const [detail,setDetail]=useState(null);

  const workerData=db.workers.find(w=>w.userId===session.id);
  const myAssignments=db.assignments.filter(a=>a.workerId===workerData?.id);
  const myComplaintIds=myAssignments.map(a=>a.complaintId);
  const myC=db.complaints.filter(c=>myComplaintIds.includes(c.id));
  const active=myC.filter(c=>!["Completed","Closed"].includes(c.status)).length;

  const navItems=[
    {id:"tasks",icon:"📋",label:"My Tasks",badge:active||undefined},
    {id:"history",icon:"✅",label:"Completed"},
  ];
  const onUpdate=(changes)=>updateDb(db=>Object.assign(db,changes));

  return (
    <Shell session={session} logout={logout} db={db} navItems={navItems} activePage={page} setPage={setPage} resetDb={null}>
      <div>
        {page==="tasks"&&(
          <div>
            <div style={{background:`linear-gradient(135deg,${C.orange},#EA580C)`,borderRadius:C.radiusLg,padding:"20px 24px",color:"#fff",marginBottom:20}}>
              <div style={{fontSize:16,fontWeight:800,marginBottom:2}}>Welcome, {session.name.split(" ")[0]}! 🔧</div>
              <div style={{fontSize:12,opacity:.85}}>{workerData?.category} · {active} active tasks</div>
            </div>
            <PageHeader title="Active Tasks" sub="Complaints assigned to you"/>
            {active===0
              ?<div style={{color:C.textMuted,fontSize:13,padding:"20px 0",textAlign:"center"}}>No active tasks right now. Great job! 🎉</div>
              :<ComplaintsTable db={db} complaints={myC.filter(c=>!["Completed","Closed"].includes(c.status))} session={session} setDetail={setDetail} view="cards"/>
            }
          </div>
        )}
        {page==="history"&&(
          <div>
            <PageHeader title="Completed Tasks" sub="Your resolved complaints"/>
            {myC.filter(c=>["Completed","Closed"].includes(c.status)).length===0
              ?<div style={{color:C.textMuted,fontSize:13,padding:"20px 0",textAlign:"center"}}>No completed tasks yet.</div>
              :<ComplaintsTable db={db} complaints={myC.filter(c=>["Completed","Closed"].includes(c.status))} session={session} setDetail={setDetail} view="cards"/>
            }
          </div>
        )}
      </div>
      {detail&&<ComplaintDetail c={detail} db={db} session={session} onClose={()=>setDetail(null)} onUpdate={onUpdate} role="worker" addNotification={addNotification} toast={toast}/>}
    </Shell>
  );
}

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function ComplaintsTable({db,complaints,session,setDetail,compact=false,view="table"}) {
  const [filter,setFilter]=useState("all");
  const [search,setSearch]=useState("");
  const [viewMode,setViewMode]=useState(view);

  const filtered=complaints.filter(c=>{
    const matchStatus=filter==="all"||c.status===filter;
    const matchSearch=!search||c.id.toLowerCase().includes(search.toLowerCase())||
      c.category.toLowerCase().includes(search.toLowerCase())||
      c.description.toLowerCase().includes(search.toLowerCase())||
      (db.users.find(u=>u.id===c.studentId)?.name||"").toLowerCase().includes(search.toLowerCase());
    return matchStatus&&matchSearch;
  }).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));

  if(compact) return (
    <div style={{display:"flex",flexDirection:"column",gap:10}}>
      {complaints.slice(0,5).map(c=><ComplaintCard key={c.id} c={c} db={db} onClick={()=>setDetail(c)} role={session.role}/>)}
    </div>
  );

  return (
    <div>
      {/* Controls bar */}
      <div style={{display:"flex",gap:10,marginBottom:16,flexWrap:"wrap",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by ID, category, student..." style={{padding:"8px 12px",borderRadius:C.radiusSm,border:`1px solid ${C.border}`,fontSize:12,width:240,outline:"none"}}/>
          <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
            {["all","Submitted","Assigned","In Progress","Waiting for Materials","Completed"].map(s=>{
              const sm=STATUS_META[s]||{color:C.textSub,bg:C.bg};
              const isActive=filter===s;
              return (
                <button key={s} onClick={()=>setFilter(s)} style={{padding:"5px 11px",borderRadius:20,border:`1px solid ${isActive?sm.color:C.border}`,background:isActive?sm.bg:C.card,color:isActive?sm.color:C.textSub,fontSize:11,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:5}}>
                  {isActive&&<span style={{width:6,height:6,borderRadius:"50%",background:sm.color,display:"inline-block"}}/>}
                  {s==="all"?"All Statuses":s}
                </button>
              );
            })}
          </div>
        </div>
        <div style={{display:"flex",gap:5,flexShrink:0}}>
          <button onClick={()=>setViewMode("table")} title="Table view" style={{padding:"6px 10px",borderRadius:C.radiusSm,border:`1px solid ${viewMode==="table"?C.primary:C.border}`,background:viewMode==="table"?C.primaryLight:C.card,cursor:"pointer",fontSize:13,color:viewMode==="table"?C.primary:C.textSub}}>☰</button>
          <button onClick={()=>setViewMode("cards")} title="Card view" style={{padding:"6px 10px",borderRadius:C.radiusSm,border:`1px solid ${viewMode==="cards"?C.primary:C.border}`,background:viewMode==="cards"?C.primaryLight:C.card,cursor:"pointer",fontSize:13,color:viewMode==="cards"?C.primary:C.textSub}}>⊞</button>
        </div>
      </div>

      {filtered.length===0&&<div style={{color:C.textMuted,fontSize:13,padding:"20px 0",textAlign:"center"}}>No complaints found matching your filters.</div>}

      {/* TABLE VIEW */}
      {viewMode==="table"&&filtered.length>0&&(
        <Card>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead>
                <tr style={{borderBottom:`2px solid ${C.border}`,background:C.bg}}>
                  {["Complaint","Student","Location","Assigned To","Status","Priority","Date"].map(h=>(
                    <th key={h} style={{padding:"10px 14px",textAlign:"left",fontSize:11,fontWeight:700,color:C.textSub,whiteSpace:"nowrap",letterSpacing:.4}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(c=>{
                  const block=db.blocks.find(b=>b.id===c.blockId);
                  const assignment=db.assignments.find(a=>a.complaintId===c.id);
                  const worker=assignment?db.workers.find(w=>w.id===assignment.workerId):null;
                  const workerUser=worker?db.users.find(u=>u.id===worker.userId):null;
                  const student=db.users.find(u=>u.id===c.studentId);
                  const pm=PRIORITY_META[c.priority]||PRIORITY_META.Medium;
                  return (
                    <tr key={c.id} onClick={()=>setDetail(c)} style={{borderBottom:`1px solid ${C.border}`,cursor:"pointer",transition:"background .1s"}}
                      onMouseEnter={e=>e.currentTarget.style.background=C.bg}
                      onMouseLeave={e=>e.currentTarget.style.background=""}>
                      <td style={{padding:"12px 14px"}}>
                        <div style={{display:"flex",alignItems:"center",gap:8}}>
                          <span style={{fontSize:14}}>{CAT_ICONS[c.category]||"📋"}</span>
                          <div>
                            <div style={{fontSize:12,fontWeight:700,color:C.text}}>{c.category}</div>
                            <div style={{fontSize:10,color:C.textMuted}}>#{c.id}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{padding:"12px 14px"}}>
                        <div style={{fontSize:12,fontWeight:600,color:C.text}}>{student?.name||"—"}</div>
                        {student?.regNo&&<div style={{fontSize:10,color:C.textMuted}}>{student.regNo}</div>}
                      </td>
                      <td style={{padding:"12px 14px"}}>
                        <div style={{fontSize:12,color:C.text}}>{block?.name||"—"}</div>
                        <div style={{fontSize:10,color:C.textMuted}}>Room {c.room} · F{c.floor}</div>
                      </td>
                      <td style={{padding:"12px 14px"}}>
                        {workerUser
                          ?<><div style={{fontSize:12,fontWeight:600,color:C.primary}}>{workerUser.name}</div><div style={{fontSize:10,color:C.textMuted}}>{worker?.category}</div></>
                          :<span style={{fontSize:11,color:C.textMuted,fontStyle:"italic"}}>Unassigned</span>
                        }
                      </td>
                      <td style={{padding:"12px 14px"}}><StatusBadge status={c.status}/></td>
                      <td style={{padding:"12px 14px"}}><Pill label={c.priority} color={pm.color} bg={pm.bg} sm/></td>
                      <td style={{padding:"12px 14px",fontSize:11,color:C.textMuted,whiteSpace:"nowrap"}}>{fmtShort(c.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* CARD VIEW */}
      {viewMode==="cards"&&filtered.length>0&&(
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))",gap:14}}>
          {filtered.map(c=><ComplaintCard key={c.id} c={c} db={db} onClick={()=>setDetail(c)} role={session.role}/>)}
        </div>
      )}
    </div>
  );
}

function PageHeader({title,sub,action}) {
  return (
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
      <div>
        <h1 style={{margin:0,fontSize:20,fontWeight:800,color:C.text}}>{title}</h1>
        {sub&&<p style={{margin:"4px 0 0",fontSize:13,color:C.textSub}}>{sub}</p>}
      </div>
      {action&&<div>{action}</div>}
    </div>
  );
}
