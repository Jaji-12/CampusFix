import {useState,useMemo} from 'react';
import {Link} from 'react-router-dom';
import {Radar,Flame,Users,Building2,Activity,Tag,X} from 'lucide-react';
import {useIssues} from '../services/useIssues';
import {Stat,Spinner,Msg,StatusBadge,PriorityBadge,Empty,fmt} from '../components/ui';
import {Bar_} from '../components/Charts';
import {CATS} from '../services/issues';
import {BUILDINGS,COLORS,group,statsFor,heat,advice} from '../utils/campus';

const LEGEND=[['green','No unresolved'],['yellow','1 unresolved'],['orange','2–3 unresolved or a high-priority one'],['red','4+ unresolved or several urgent']];
export default function CampusPulse(){
  const {issues,loading,error}=useIssues();
  const [sel,setSel]=useState(null),[status,setStatus]=useState('all'),[high,setHigh]=useState(false),[cat,setCat]=useState(''),[more,setMore]=useState(false);
  const d=useMemo(()=>{
    const g=group(issues),st={};BUILDINGS.forEach(b=>st[b.id]=statsFor(g.byB[b.id]));
    const f=group(issues.filter(i=>(status==='all'||i.status===status)&&(!high||i.priority==='High')&&(!cat||i.category===cat))),fs={};
    BUILDINGS.forEach(b=>fs[b.id]=statsFor(f.byB[b.id]));
    const aff=new Set(),cc={};issues.forEach(i=>{cc[i.category]=(cc[i.category]||0)+1;if(i.status!=='Resolved'){aff.add(i.userId);(i.supporterIds||[]).forEach(s=>aff.add(s));}});
    const rank=BUILDINGS.map(b=>({b,s:st[b.id]}));
    return {g,st,fs,aff:aff.size,cat:Object.entries(cc).sort((a,b)=>b[1]-a[1])[0],hot:rank.filter(r=>r.s.isHotspot).sort((a,b)=>b.s.score-a.s.score),
      worst:[...rank].sort((a,b)=>b.s.score-a.s.score)[0],mostOpen:[...rank].sort((a,b)=>b.s.open-a.s.open)[0]};
  },[issues,status,high,cat]);
  if(loading)return <Spinner/>;
  const filtering=status!=='all'||high||cat,b=BUILDINGS.find(x=>x.id===sel),s=b&&d.st[b.id],list=b?d.g.byB[b.id]:[];
  const chip=(v,l)=><button key={v} onClick={()=>setStatus(v)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${status===v?'border-electric bg-electric text-white':'border-blue-200 bg-white text-navy'}`}>{l}</button>;
  return <div className="space-y-6">
    <div><h1 className="flex items-center gap-2 text-3xl"><Radar className="text-electric"/>Campus Pulse</h1>
      <p className="mt-1 text-slate-600">See the problems. Identify the hotspots. Improve the campus.</p>
      <span className="mt-2 inline-flex items-center gap-2 text-sm text-emerald-700"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500"/>Live – updates as complaints change</span></div>
    {error&&<Msg m={{text:error}}/>}
    <div className="card flex flex-wrap items-center gap-2">{chip('all','All issues')}{chip('Pending','Pending')}{chip('In Progress','In progress')}{chip('Resolved','Resolved')}
      <button onClick={()=>setHigh(!high)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${high?'border-red-500 bg-red-500 text-white':'border-blue-200 bg-white text-navy'}`}>High priority only</button>
      <select className="input w-auto" value={cat} onChange={e=>setCat(e.target.value)}><option value="">All categories</option>{CATS.map(c=><option key={c}>{c}</option>)}</select>
      {filtering&&<button className="btn-s" onClick={()=>{setStatus('all');setHigh(false);setCat('');}}><X size={16}/>Clear filters</button>}</div>
    <div className="grid gap-5 xl:grid-cols-3">
      <div className="card xl:col-span-2">
        <svg viewBox="0 0 810 490" className="w-full" role="img" aria-label="Campus heatmap">
          <rect width="810" height="490" rx="24" fill="#f4f9ff"/><rect x="20" y="150" width="770" height="30" fill="#e2ecf9"/><rect x="20" y="300" width="770" height="30" fill="#e2ecf9"/>
          {BUILDINGS.map(x=>{const f=d.fs[x.id],rv=status==='Resolved',c=COLORS[rv?'green':heat(f)],n=rv?f.resolved:f.open,dim=filtering&&f.total===0;
            return <g key={x.id} tabIndex={0} role="button" aria-label={`${x.name}: ${n} complaints`} onClick={()=>{setSel(x.id);setMore(false);}} onKeyDown={e=>e.key==='Enter'&&setSel(x.id)} style={{cursor:'pointer',opacity:dim?.35:1,filter:`drop-shadow(0 0 7px ${c}99)`}}>
              <rect x={x.x} y={x.y} width={x.w} height={x.h} rx="16" fill={c+'26'} stroke={sel===x.id?'#1d6bff':c} strokeWidth={sel===x.id?5:2.5}/>
              <text x={x.x+x.w/2} y={x.y+x.h/2+4} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0b1f4d">{x.name}</text>
              <circle cx={x.x+x.w-20} cy={x.y+20} r="14" fill={c}/><text x={x.x+x.w-20} y={x.y+25} textAnchor="middle" fontSize="13" fontWeight="800" fill={c==='#eab308'?'#0b1f4d':'#fff'}>{n}</text></g>;})}
        </svg>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">{LEGEND.map(([k,l])=><span key={k} className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{background:COLORS[k]}}/>{l}</span>)}</div>
        <p className="mt-1 text-xs text-slate-400">Badge = unresolved complaints{status==='Resolved'&&' (resolved count in this view)'}. Click a building for details.</p>
        {d.g.unmapped.length>0&&<p className="mt-2 text-xs text-amber-700">{d.g.unmapped.length} complaint(s) have a location that matches no building and are not shown on the map.</p>}
      </div>
      <div className="card">{!b?<Empty text="Select a building on the map to see its complaints."/>:<div className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl"><Building2 className="text-electric" size={20}/>{b.name}</h2>
        <div className="grid grid-cols-2 gap-3 text-sm">{[['Total',s.total],['Pending',s.pending],['In progress',s.progress],['Resolved',s.resolved],['High priority (open)',s.high],['Most reported',s.topCat]].map(([l,v])=><div key={l} className="rounded-xl bg-sky p-3"><div className="text-lg font-extrabold text-navy">{v}</div><div className="text-slate-500">{l}</div></div>)}</div>
        <div><h3 className="mb-2 text-base">{more?'All complaints':'Recent complaints'}</h3>{!list.length?<p className="text-sm text-slate-400">No complaints from this building.</p>:
          <ul className="space-y-2">{list.slice(0,more?200:3).map(i=><li key={i.issueId}><Link to={`/admin/issue/${i.issueId}`} className="block rounded-xl border border-blue-100 p-2.5 text-sm hover:bg-sky"><div className="flex justify-between gap-2"><b className="text-electric">{i.issueId}</b><span className="text-xs text-slate-400">{fmt(i.createdAt)}</span></div><div className="truncate">{i.title}</div><div className="mt-1 flex gap-2"><StatusBadge s={i.status}/><PriorityBadge p={i.priority}/></div></Link></li>)}</ul>}
          {list.length>3&&<button className="btn-s mt-3 w-full" onClick={()=>setMore(!more)}>{more?'Show fewer':`View all ${list.length} complaints`}</button>}</div></div>}</div></div>
    <div><h2 className="mb-3 text-2xl">Campus hotspots</h2>{!d.hot.length?<Empty text="No hotspots right now – every building is under control."/>:
      <div className="grid gap-4 md:grid-cols-3">{d.hot.slice(0,3).map(({b,s},k)=><div key={b.id} className="card border-l-4" style={{borderLeftColor:COLORS[heat(s)]}}>
        <div className="text-sm font-bold text-electric">Hotspot #{k+1}</div><h3 className="text-lg">{b.name}</h3>
        <ul className="mt-2 space-y-1 text-sm"><li><b>{s.open}</b> unresolved ({s.high} high priority)</li><li><b>{s.affected}</b> students affected</li><li>Most common issue: <b>{s.openTopCat||'—'}</b></li></ul>
        <p className="mt-3 rounded-xl bg-sky p-2.5 text-sm text-navy"><b>Recommended: </b>{advice(s)}</p></div>)}</div>}
      <p className="mt-2 text-xs text-slate-400">Hotspot rules: 2+ unresolved, or a high-priority unresolved issue, or 2+ of the same category. Ranked by 2×unresolved + 3×high priority + students affected + 2 if repeated category. No AI involved.</p></div>
    <div><h2 className="mb-3 text-2xl">Impact insights</h2>
      <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"><Stat label="Most problematic" value={d.worst?.s.score?d.worst.b.short:'—'} icon={Flame} tone="text-red-600 bg-red-50"/><Stat label="Most unresolved" value={d.mostOpen?.s.open?`${d.mostOpen.b.short} (${d.mostOpen.s.open})`:'—'} icon={Building2}/><Stat label="Top issue category" value={d.cat?.[0]||'—'} icon={Tag}/><Stat label="Students affected" value={d.aff} icon={Users}/><Stat label="Active hotspots" value={d.hot.length} icon={Activity} tone="text-orange-600 bg-orange-50"/></div>
      <Bar_ title="Unresolved complaints by building" data={BUILDINGS.map(x=>({name:x.short,value:d.st[x.id].open}))}/></div>
  </div>;
}