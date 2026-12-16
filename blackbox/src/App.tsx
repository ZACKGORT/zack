import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line, Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Bell, Bot, Boxes, Check,
  ChevronDown, ChevronRight, CircleHelp, Command, Cpu, Database, Download, Ellipsis,
  Eye, Filter, Gauge, GitBranch, HardDrive, Layers3, LockKeyhole, Maximize2, Menu,
  MoreHorizontal, Network, Pause, Play, Plus, Radio, RefreshCw, Search, Server,
  Settings2, ShieldCheck, Signal, SlidersHorizontal, Terminal, Workflow, X, Zap
} from 'lucide-react';

type Status = 'RUNNING'|'REVIEW'|'QUEUED'|'COMPLETED'|'FAILED'|'PAUSED';
type Operation = {id:string;name:string;agent:string;model:string;stage:string;progress:number;elapsed:string;status:Status;cpu:number;tokens:string};
const initialOps: Operation[] = [
 {id:'OP-84291',name:'Repository migration / core-api',agent:'ENG-07',model:'Claude Sonnet 4',stage:'IMPLEMENTATION',progress:72,elapsed:'04:32',status:'RUNNING',cpu:68,tokens:'42.8k'},
 {id:'OP-84290',name:'Threat surface assessment',agent:'SEC-02',model:'GPT-5',stage:'AWAITING REVIEW',progress:100,elapsed:'08:14',status:'REVIEW',cpu:12,tokens:'18.2k'},
 {id:'OP-84288',name:'Customer signal synthesis',agent:'RSR-11',model:'Gemini 2.5 Pro',stage:'RESEARCH',progress:41,elapsed:'02:06',status:'RUNNING',cpu:44,tokens:'26.1k'},
 {id:'OP-84286',name:'Regression suite / release 2.8',agent:'TST-04',model:'Claude Sonnet 4',stage:'QUEUED',progress:0,elapsed:'—',status:'QUEUED',cpu:0,tokens:'—'},
 {id:'OP-84281',name:'API documentation refresh',agent:'DOC-03',model:'GPT-5',stage:'COMPLETE',progress:100,elapsed:'11:48',status:'COMPLETED',cpu:0,tokens:'31.4k'},
];
const nav = [
 {group:'OPERATIONS',items:[['COMMAND',Activity],['OPERATIONS',Radio],['AGENTS',Bot],['WORKFLOWS',Workflow]]},
 {group:'PLATFORM',items:[['MODELS',Layers3],['INFRASTRUCTURE',Server],['ENDPOINTS',Network]]},
 {group:'GOVERNANCE',items:[['SECURITY',ShieldCheck],['ANALYTICS',Gauge],['SYSTEM',Settings2]]}
] as const;
const agents = [
 {id:'ENG-07',role:'Software engineer',task:'Repository migration / core-api',state:'EXECUTING',load:68},
 {id:'SEC-02',role:'Security auditor',task:'Threat surface assessment',state:'REVIEW',load:12},
 {id:'RSR-11',role:'Research analyst',task:'Customer signal synthesis',state:'EXECUTING',load:44},
 {id:'TST-04',role:'Test engineer',task:'Regression suite / release 2.8',state:'STANDBY',load:0},
];
const events = [
 ['10:42:18','ENG-07','FILE_WRITE','src/auth/session.ts updated','info'],
 ['10:41:56','SEC-02','APPROVAL','Policy exception requires authorization','warn'],
 ['10:41:22','RSR-11','TOOL_CALL','Web retrieval completed · 18 sources','info'],
 ['10:40:51','INFRA-03','RESOURCE','GPU allocation normalized to 64%','success'],
 ['10:39:07','ENG-07','CHECKPOINT','Implementation checkpoint 07/10','info'],
 ['10:37:44','SYS-CORE','DISPATCH','Operation OP-84291 assigned','success'],
] as const;
const fmt = (n:number) => String(n).padStart(2,'0');

function Topology({selected,setSelected}:{selected:string;setSelected:(v:string)=>void}) {
 const nodes = useMemo(()=>[
  {id:'ORCHESTRATOR',p:[0,0.55,0],kind:'core'},
  {id:'ENG-07',p:[-2.1,0.35,0.25],kind:'agent'},
  {id:'SEC-02',p:[-1.1,-1.1,0.5],kind:'agent'},
  {id:'RSR-11',p:[1.15,-1.05,-.2],kind:'agent'},
  {id:'TST-04',p:[2.1,.35,.2],kind:'agent'},
  {id:'MODEL-A',p:[-2.5,1.55,-.5],kind:'model'},
  {id:'MODEL-B',p:[0,2.05,-.5],kind:'model'},
  {id:'MODEL-C',p:[2.5,1.5,-.4],kind:'model'},
  {id:'GPU-CLUSTER',p:[0,-2.15,-.1],kind:'infra'},
 ] as {id:string;p:[number,number,number];kind:string}[],[]);
 const links = [[0,1],[0,2],[0,3],[0,4],[1,5],[1,6],[2,6],[3,7],[4,7],[1,8],[2,8],[3,8],[4,8]];
 return <div className="topology-canvas">
  <Canvas camera={{position:[0,0.4,7.4],fov:42}} dpr={[1,1.6]}>
   <ambientLight intensity={1.4}/><pointLight position={[4,5,5]} intensity={2}/>
   <group rotation={[0.08,-0.18,0]}>
    {links.map(([a,b],i)=><Line key={i} points={[nodes[a].p,nodes[b].p]} color={a===0?'#789c87':'#40534e'} transparent opacity={a===0?.72:.46} lineWidth={a===0?1.25:.8}/>)}
    {nodes.map((n,i)=><Node key={n.id} node={n} active={selected===n.id} onClick={()=>setSelected(n.id)}/>)}
   </group>
   <OrbitControls enablePan enableZoom minDistance={4.5} maxDistance={11} autoRotate autoRotateSpeed={0.28} />
  </Canvas>
  <div className="topo-legend"><span><i className="dot dot-core"/>ORCHESTRATION</span><span><i className="dot dot-agent"/>AGENTS</span><span><i className="dot dot-model"/>MODELS</span><span><i className="dot dot-infra"/>INFRASTRUCTURE</span></div>
  <div className="topo-coords mono">TOPOLOGY / LIVE GRAPH<br/>9 NODES · 13 LINKS</div>
 </div>;
}
function Node({node,active,onClick}:{node:{id:string;p:[number,number,number];kind:string};active:boolean;onClick:()=>void}) {
 const ref = useRef<THREE.Mesh>(null);
 useFrame(({clock})=>{if(ref.current && node.kind==='core') ref.current.scale.setScalar(1+Math.sin(clock.elapsedTime*1.8)*.07)});
 const color = node.kind==='core'?'#b4c9ae':node.kind==='agent'?'#7fae9b':node.kind==='model'?'#83aab5':'#c4a36e';
 return <group position={node.p}>
  <mesh ref={ref} onClick={onClick}><sphereGeometry args={[node.kind==='core'?.15:.095,20,20]}/><meshStandardMaterial color={active?'#e5f0d9':color} emissive={color} emissiveIntensity={active?1.2:.42} roughness={.38}/></mesh>
  {(active||node.kind==='core')&&<mesh><sphereGeometry args={[node.kind==='core'?.28:.19,20,20]}/><meshBasicMaterial color={color} transparent opacity={active?.2:.1} wireframe/></mesh>}
  <Html distanceFactor={9} position={[0,-.25,0]} center style={{pointerEvents:'none'}}><span className="node-label">{node.id}</span></Html>
 </group>;
}
function StatusPill({status}:{status:Status}) {return <span className={'status status-'+status.toLowerCase()}><i/>{status}</span>}
function MiniChart({values}:{values:number[]}) {
 const pts=values.map((v,i)=>`${(i/(values.length-1))*100},${40-v*.34}`).join(' ');
 return <svg className="spark" viewBox="0 0 100 42" preserveAspectRatio="none"><polyline points={pts} fill="none" stroke="#8fae8a" strokeWidth="1.6" vectorEffect="non-scaling-stroke"/><polyline points={`0,42 ${pts} 100,42`} fill="rgba(143,174,138,.08)" stroke="none"/></svg>;
}
function App() {
 const [section,setSection]=useState('COMMAND');
 const [ops,setOps]=useState(initialOps);
 const [selected,setSelected]=useState('ENG-07');
 const [selectedOp,setSelectedOp]=useState<string|null>(null);
 const [search,setSearch]=useState('');
 const [showAlerts,setShowAlerts]=useState(false);
 const [showCommand,setShowCommand]=useState(false);
 const [mobileNav,setMobileNav]=useState(false);
 const [paused,setPaused]=useState(false);
 const [tick,setTick]=useState(0);
 useEffect(()=>{const t=setInterval(()=>{setTick(v=>v+1);if(!paused)setOps(old=>old.map((o,i)=>o.status==='RUNNING'?{...o,progress:Math.min(98,o.progress+(i===0?1:Math.random()>.6?1:0)),cpu:Math.max(20,Math.min(90,o.cpu+(Math.random()-.5)*4))}:o));},2400);return()=>clearInterval(t)},[paused]);
 useEffect(()=>{const fn=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setShowCommand(v=>!v)}if(e.key==='Escape'){setShowCommand(false);setSelectedOp(null)}};window.addEventListener('keydown',fn);return()=>window.removeEventListener('keydown',fn)},[]);
 const active=ops.filter(o=>o.status==='RUNNING').length;
 const filtered=ops.filter(o=>(o.name+' '+o.id+' '+o.agent).toLowerCase().includes(search.toLowerCase()));
 const openOperation=(id:string)=>setSelectedOp(id);
 const changeStatus=(id:string,status:Status)=>setOps(old=>old.map(o=>o.id===id?{...o,status}:o));
 const currentOp=ops.find(o=>o.id===selectedOp);
 return <div className="app-shell">
  <header className="topbar">
   <button className="mobile-menu icon-btn" onClick={()=>setMobileNav(v=>!v)}><Menu size={17}/></button>
   <div className="brand"><span className="brand-mark"><span/></span><span>BLACKBOX</span><b>OPS</b></div>
   <div className="top-divider"/>
   <button className="workspace-select"><span className="env-dot"/>PRODUCTION <ChevronDown size={12}/></button>
   <div className="top-spacer"/>
   <div className="global-health"><span className="pulse-dot"/>ALL SYSTEMS NOMINAL <span className="health-sep"/>99.98% UPTIME</div>
   <button className="search-trigger" onClick={()=>setShowCommand(true)}><Search size={14}/><span>Search operations, agents...</span><kbd>⌘ K</kbd></button>
   <button className="icon-btn alert-trigger" onClick={()=>setShowAlerts(v=>!v)}><Bell size={16}/><i/></button>
   <div className="avatar">ZG</div>
  </header>
  <div className="app-body">
   <aside className={'sidebar '+(mobileNav?'sidebar-open':'')}>
    <div className="sidebar-top"><span className="micro-label">WORKSPACE</span><button className="icon-btn"><Ellipsis size={16}/></button></div>
    {nav.map(group=><div className="nav-group" key={group.group}><div className="nav-heading">{group.group}</div>{group.items.map(([label,Icon])=><button key={label} className={'nav-item '+(section===label?'nav-active':'')} onClick={()=>{setSection(label);setMobileNav(false)}}><Icon size={15}/><span>{label}</span>{label==='OPERATIONS'&&<em>12</em>}</button>)}</div>)}
    <div className="sidebar-bottom"><div className="connection-card"><div className="connection-icon"><ShieldCheck size={15}/></div><div><strong>SECURE CONNECTION</strong><small>mTLS · AES-256 · ACTIVE</small></div><span className="tiny-green"/></div><div className="operator-row"><div className="avatar avatar-small">ZG</div><div><strong>OPERATOR / ZG</strong><small>COMMAND ACCESS</small></div><MoreHorizontal size={16}/></div></div>
   </aside>
   <main className="main-content">
    <div className="breadcrumb"><span>BLACKBOX</span><ChevronRight size={12}/><span>OPERATIONS</span><ChevronRight size={12}/><strong>{section}</strong><div className="crumb-right mono">SYS.TIME {new Date().toLocaleTimeString('en-US',{hour12:false})} UTC−05</div></div>
    {section==='COMMAND'?<CommandView {...{ops,active,selected,setSelected,filtered,search,setSearch,openOperation,tick,paused,setPaused,changeStatus}}/>:<SectionView section={section} ops={ops} setSection={setSection} openOperation={openOperation}/>}
   </main>
  </div>
  {showAlerts&&<div className="alerts-pop"><div className="popover-head">OPERATOR ATTENTION <span className="count">02</span><button className="icon-btn" onClick={()=>setShowAlerts(false)}><X size={14}/></button></div><div className="alert-row"><AlertTriangle size={15}/><div><b>Authorization required</b><small>SEC-02 · OP-84290 · 10:41:56</small></div></div><div className="alert-row"><AlertTriangle size={15}/><div><b>GPU capacity approaching threshold</b><small>CLUSTER-03 · 10:32:11</small></div></div></div>}
  {showCommand&&<div className="modal-scrim" onMouseDown={()=>setShowCommand(false)}><div className="command-modal" onMouseDown={e=>e.stopPropagation()}><div className="command-search"><Search size={17}/><input autoFocus placeholder="Search operations, agents, commands..." value={search} onChange={e=>setSearch(e.target.value)}/><kbd>ESC</kbd></div><div className="command-results"><small>QUICK NAVIGATION</small>{['COMMAND','OPERATIONS','AGENTS','WORKFLOWS','MODELS','INFRASTRUCTURE','SECURITY','ANALYTICS'].map(s=><button key={s} onClick={()=>{setSection(s);setShowCommand(false)}}><Command size={14}/>{s}<span>OPEN</span></button>)}</div></div></div>}
  {currentOp&&<div className="drawer-scrim" onClick={()=>setSelectedOp(null)}><aside className="inspector" onClick={e=>e.stopPropagation()}><div className="inspector-head"><div><div className="micro-label">OPERATION INSPECTOR</div><h2>{currentOp.name}</h2><span className="mono muted">{currentOp.id} / {currentOp.agent}</span></div><button className="icon-btn" onClick={()=>setSelectedOp(null)}><X size={17}/></button></div><div className="inspector-status"><StatusPill status={currentOp.status}/><span className="mono muted">ELAPSED {currentOp.elapsed}</span></div><div className="inspector-section"><div className="section-kicker">EXECUTION PROGRESS</div><div className="progress-large"><span style={{width:currentOp.progress+'%'}}/></div><div className="progress-label"><b>{currentOp.progress}%</b><span>{currentOp.stage}</span></div></div><div className="inspector-grid"><div><small>MODEL</small><b>{currentOp.model}</b></div><div><small>TOKEN USAGE</small><b>{currentOp.tokens}</b></div><div><small>RESOURCE LOAD</small><b>{Math.round(currentOp.cpu)}%</b></div><div><small>ENVIRONMENT</small><b>PROD / US-EAST-1</b></div></div><div className="inspector-section"><div className="section-kicker">EXECUTION TIMELINE</div>{['Request received','Execution plan generated','Agent initialized','Environment provisioned','Implementation checkpoint','Validation & review'].map((s,i)=><div className="timeline-row" key={s}><span className={'timeline-mark '+(i<Math.ceil(currentOp.progress/20)?'done':'')}/><div><b>{s}</b><small>{i<Math.ceil(currentOp.progress/20)?'COMPLETED':'PENDING'}</small></div><time>{i<Math.ceil(currentOp.progress/20)?'10:'+fmt(12+i*3):'—'}</time></div>)}</div><div className="inspector-actions">{currentOp.status==='RUNNING'?<button className="btn-secondary" onClick={()=>changeStatus(currentOp.id,'PAUSED')}><Pause size={14}/> PAUSE</button>:<button className="btn-secondary" onClick={()=>changeStatus(currentOp.id,'RUNNING')}><Play size={14}/> RESUME</button>}<button className="btn-primary" onClick={()=>changeStatus(currentOp.id,'COMPLETED')}><Check size={14}/> MARK COMPLETE</button></div></aside></div>}
  </div>;
}
function CommandView(p:any) {
 const {ops,active,selected,setSelected,filtered,search,setSearch,openOperation,tick,paused,setPaused,changeStatus}=p;
 return <>
  <div className="page-heading"><div><div className="eyebrow"><span className="pulse-dot"/> OPERATIONAL PICTURE <span className="eyebrow-line"/></div><h1>Command <span>center</span></h1><p>System-wide operational status and autonomous activity overview.</p></div><div className="heading-actions"><button className="btn-secondary" onClick={()=>setPaused(!paused)}>{paused?<Play size={14}/>:<Pause size={14}/>} {paused?'RESUME FEED':'PAUSE FEED'}</button><button className="btn-primary" onClick={()=>openOperation('OP-84291')}><Plus size={15}/> NEW OPERATION</button></div></div>
  <div className="metrics-grid">
   <Metric label="ACTIVE AGENTS" value="08" delta="+2" sub="vs. previous hour" icon={<Bot size={15}/>} spark={[20,28,25,36,32,42,39,54,51,62]}/>
   <Metric label="LIVE EXECUTIONS" value={String(active+5).padStart(2,'0')} delta="+18%" sub="throughput / 24h" icon={<Activity size={15}/>} spark={[18,22,21,34,29,40,38,50,58,65]}/>
   <Metric label="GPU UTILIZATION" value="64.8%" delta="−3.2%" sub="cluster capacity" icon={<Cpu size={15}/>} spark={[70,66,73,68,62,67,64,69,66,65]}/>
   <Metric label="PENDING REVIEW" value="02" delta="ACTION" sub="operator attention" icon={<AlertTriangle size={15}/>} spark={[15,18,14,22,20,26,22,32,29,36]} warn/>
  </div>
  <div className="content-grid">
   <section className="panel topology-panel"><PanelHead title="OPERATIONAL TOPOLOGY" meta="LIVE SYSTEM GRAPH" right={<button className="panel-icon"><Maximize2 size={14}/></button>}/><Topology selected={selected} setSelected={setSelected}/><div className="topology-footer"><div><span className="micro-label">SELECTED NODE</span><strong>{selected}</strong></div><div><span className="micro-label">CONNECTIONS</span><strong>{selected==='ORCHESTRATOR'?'04':'03'} <span className="muted">ACTIVE</span></strong></div><div><span className="micro-label">GRAPH LATENCY</span><strong>18<span className="muted">MS</span></strong></div><button className="text-action">INSPECT NODE <ChevronRight size={12}/></button></div></section>
   <section className="panel attention-panel"><PanelHead title="OPERATOR ATTENTION" meta="02 REQUIRES ACTION"/><div className="attention-item"><div className="attention-symbol"><ShieldCheck size={16}/></div><div className="attention-copy"><b>Authorization checkpoint</b><p>SEC-02 requests approval for a policy exception.</p><small>OP-84290 · 00:46 AGO</small></div><button className="review-btn" onClick={()=>openOperation('OP-84290')}>REVIEW <ChevronRight size={12}/></button></div><div className="attention-item"><div className="attention-symbol amber"><Gauge size={16}/></div><div className="attention-copy"><b>GPU capacity threshold</b><p>Cluster 03 approaching configured allocation limit.</p><small>INFRA-03 · 09:12 AGO</small></div><button className="review-btn" onClick={()=>{}}>INSPECT <ChevronRight size={12}/></button></div><div className="attention-foot"><span className="tiny-green"/> NO CRITICAL INCIDENTS <span>·</span> LAST CHECK 10:42:18</div></section>
  </div>
  <div className="lower-grid">
   <section className="panel operations-panel"><PanelHead title="ACTIVE OPERATIONS" meta={`${ops.length} REGISTERED`} right={<div className="table-tools"><div className="inline-search"><Search size={13}/><input placeholder="Filter operations" value={search} onChange={e=>setSearch(e.target.value)}/></div><button className="panel-icon"><Filter size={14}/></button></div>}/><div className="table-wrap"><table><thead><tr><th>OPERATION</th><th>ASSIGNED UNIT</th><th>STAGE</th><th>PROGRESS</th><th>ELAPSED</th><th>STATE</th><th/></tr></thead><tbody>{filtered.map((o:Operation)=><tr key={o.id} onClick={()=>openOperation(o.id)}><td><b>{o.name}</b><small className="mono">{o.id} · {o.model}</small></td><td><span className="unit-tag">{o.agent}</span></td><td className="stage-cell">{o.stage}</td><td><div className="table-progress"><span style={{width:o.progress+'%'}}/></div><small className="mono">{o.progress}%</small></td><td className="mono">{o.elapsed}</td><td><StatusPill status={o.status}/></td><td><ChevronRight size={14}/></td></tr>)}</tbody></table></div><div className="panel-foot"><span>SHOWING {filtered.length} OF {ops.length} OPERATIONS</span><button className="text-action">VIEW REGISTER <ChevronRight size={12}/></button></div></section>
   <section className="panel activity-panel"><PanelHead title="EVENT STREAM" meta="REAL-TIME" right={<button className="panel-icon"><MoreHorizontal size={15}/></button>}/><div className="event-list">{events.map((e,i)=><div className="event-row" key={i}><time>{e[0]}</time><span className={'event-dot '+e[4]}/><div><div><b>{e[1]}</b><span className="event-type">{e[2]}</span></div><p>{e[3]}</p></div></div>)}</div><div className="panel-foot"><span><span className="pulse-dot"/> STREAM CONNECTED · {tick+128} EVENTS</span><button className="text-action">FULL LOG <ChevronRight size={12}/></button></div></section>
  </div>
  <div className="agents-strip"><div className="agents-title"><div className="section-kicker">DEPLOYED AGENTS</div><span>04 / 08 ACTIVE</span></div>{agents.map(a=><button className={'agent-card '+(selected===a.id?'agent-selected':'')} key={a.id} onClick={()=>setSelected(a.id)}><div className="agent-card-top"><span className="agent-icon"><Bot size={15}/></span><span className={'agent-state '+(a.state==='EXECUTING'?'state-live':a.state==='REVIEW'?'state-review':'')}>{a.state}</span></div><b>{a.id}</b><small>{a.role}</small><div className="agent-task">{a.task}</div><div className="agent-load"><span style={{width:a.load+'%'}}/></div><div className="agent-card-bottom"><span>RESOURCE LOAD</span><b>{a.load}%</b></div></button>)}</div>
 </>;
}
function Metric({label,value,delta,sub,icon,spark,warn=false}:{label:string;value:string;delta:string;sub:string;icon:ReactNode;spark:number[];warn?:boolean}) {
 return <div className="metric-card"><div className="metric-top"><span>{label}</span><i>{icon}</i></div><div className="metric-main"><strong>{value}</strong><span className={warn?'metric-warn':'metric-delta'}>{delta}</span></div><div className="metric-bottom"><small>{sub}</small><MiniChart values={spark}/></div></div>;
}
function PanelHead({title,meta,right}:{title:string;meta:string;right?:ReactNode}) {return <div className="panel-head"><div><h3>{title}</h3><span>{meta}</span></div>{right}</div>}
function SectionView({section,ops,setSection,openOperation}:{section:string;ops:Operation[];setSection:(s:string)=>void;openOperation:(s:string)=>void}) {
 const [tab,setTab]=useState('ALL');
 const [query,setQuery]=useState('');
 const titles:Record<string,string>={OPERATIONS:'Operations register',AGENTS:'Agent registry',WORKFLOWS:'Workflow orchestration',MODELS:'Model intelligence',INFRASTRUCTURE:'Infrastructure command',ENDPOINTS:'Service endpoints',SECURITY:'Security & governance',ANALYTICS:'Performance intelligence',SYSTEM:'System configuration'};
 const descriptions:Record<string,string>={OPERATIONS:'Monitor, inspect, and control autonomous executions.',AGENTS:'Manage deployed autonomous units and their capabilities.',WORKFLOWS:'Design and coordinate multi-agent execution plans.',MODELS:'Inspect model availability, performance, and allocation.',INFRASTRUCTURE:'Observe compute resources and execution environments.',ENDPOINTS:'Manage deployed inference and service interfaces.',SECURITY:'Access control, policy enforcement, and audit records.',ANALYTICS:'Operational performance, efficiency, and utilization.',SYSTEM:'Workspace configuration and platform controls.'};
 return <><div className="page-heading"><div><div className="eyebrow"><span className="pulse-dot"/> PLATFORM / {section}</div><h1>{titles[section]||section}</h1><p>{descriptions[section]}</p></div><div className="heading-actions"><button className="btn-secondary"><Download size={14}/> EXPORT</button><button className="btn-primary" onClick={()=>section==='OPERATIONS'?openOperation('OP-84291'):setSection('COMMAND')}><Plus size={15}/> {section==='OPERATIONS'?'NEW OPERATION':'COMMAND VIEW'}</button></div></div>
 <div className="section-summary">{[['SYSTEM STATUS','NOMINAL'],['REGISTERED',section==='AGENTS'?'08':section==='MODELS'?'24':'128'],['ACTIVE',section==='AGENTS'?'06':'12'],['LAST SYNCHRONIZED','JUST NOW']].map(([l,v])=><div key={l}><small>{l}</small><b>{v}</b></div>)}</div>
 <section className="panel section-panel"><PanelHead title={section==='OPERATIONS'?'EXECUTION REGISTER':section==='AGENTS'?'DEPLOYED UNITS':section==='WORKFLOWS'?'WORKFLOW LIBRARY':section==='MODELS'?'MODEL REGISTRY':section==='SECURITY'?'SECURITY EVENT REGISTER':'SYSTEM REGISTER'} meta="PRODUCTION / US-EAST-1" right={<div className="table-tools"><div className="inline-search"><Search size={13}/><input placeholder="Search register..." value={query} onChange={e=>setQuery(e.target.value)}/></div><button className="panel-icon"><SlidersHorizontal size={14}/></button></div>}/><div className="filter-tabs">{['ALL','ACTIVE','ATTENTION','COMPLETED'].map(t=><button className={tab===t?'filter-active':''} onClick={()=>setTab(t)} key={t}>{t}</button>)}</div>
 {section==='OPERATIONS'?<div className="table-wrap"><table><thead><tr><th>OPERATION</th><th>ASSIGNED UNIT</th><th>MODEL</th><th>STAGE</th><th>PROGRESS</th><th>STATE</th><th/></tr></thead><tbody>{ops.filter(o=>(o.name+o.id).toLowerCase().includes(query.toLowerCase())).filter(o=>tab==='ALL'||(tab==='ACTIVE'&&o.status==='RUNNING')||(tab==='ATTENTION'&&o.status==='REVIEW')||(tab==='COMPLETED'&&o.status==='COMPLETED')).map(o=><tr key={o.id} onClick={()=>openOperation(o.id)}><td><b>{o.name}</b><small className="mono">{o.id}</small></td><td><span className="unit-tag">{o.agent}</span></td><td>{o.model}</td><td>{o.stage}</td><td><div className="table-progress"><span style={{width:o.progress+'%'}}/></div><small>{o.progress}%</small></td><td><StatusPill status={o.status}/></td><td><ChevronRight size={14}/></td></tr>)}</tbody></table></div>:<div className="registry-grid">{(section==='AGENTS'?agents:section==='WORKFLOWS'?[{id:'WF-001',role:'Software delivery pipeline',task:'Plan → Build → Test → Review',state:'ACTIVE',load:78},{id:'WF-002',role:'Security assessment',task:'Discover → Analyze → Report',state:'ACTIVE',load:46},{id:'WF-003',role:'Research synthesis',task:'Collect → Synthesize → Verify',state:'READY',load:0}]:section==='MODELS'?[{id:'MDL-014',role:'Claude Sonnet 4',task:'Anthropic · General reasoning',state:'AVAILABLE',load:24},{id:'MDL-021',role:'GPT-5',task:'OpenAI · Reasoning',state:'AVAILABLE',load:31},{id:'MDL-008',role:'Gemini 2.5 Pro',task:'Google · Multimodal',state:'AVAILABLE',load:18}]:section==='INFRASTRUCTURE'?[{id:'GPU-CL-03',role:'GPU compute cluster',task:'US-EAST-1 · 8× accelerator nodes',state:'NOMINAL',load:65},{id:'CPU-POOL-01',role:'CPU execution pool',task:'US-EAST-1 · 128 vCPU',state:'NOMINAL',load:42},{id:'MEM-POOL-02',role:'Memory allocation',task:'512 GB provisioned',state:'NOMINAL',load:71}]:section==='SECURITY'?[{id:'POL-019',role:'Policy exception review',task:'SEC-02 · OP-84290',state:'REVIEW',load:0},{id:'AUD-8821',role:'Privileged access event',task:'Operator authorization · 10:32',state:'LOGGED',load:0},{id:'KEY-001',role:'Credential rotation',task:'All production service keys',state:'NOMINAL',load:0}]:[{id:'SYS-CORE',role:'Core orchestration service',task:'Primary control plane',state:'NOMINAL',load:22},{id:'SYS-EVT',role:'Event transport',task:'Streaming event bus',state:'NOMINAL',load:18},{id:'SYS-OBS',role:'Observability service',task:'Metrics and traces',state:'NOMINAL',load:35}]).filter(x=>(x.id+x.role+x.task).toLowerCase().includes(query.toLowerCase())).map(x=><div className="registry-card" key={x.id}><div className="registry-card-top"><span className="unit-tag">{x.id}</span><span className="tiny-green"/></div><h3>{x.role}</h3><p>{x.task}</p><div className="registry-load"><span style={{width:x.load+'%'}}/></div><div className="registry-card-foot"><span>{x.state}</span><b>{x.load}% {x.load?'LOAD':''}</b></div></div>)}</div>}</section>
 <div className="bottom-note"><ShieldCheck size={14}/> ALL DISPLAYED VALUES ARE SIMULATED DEMONSTRATION DATA <span>·</span> NO PRODUCTION SYSTEMS CONNECTED</div></>;
}
export default App;