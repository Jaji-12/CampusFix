import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Search,X} from 'lucide-react';
import {useIssues} from '../services/useIssues';import {useAuth} from '../context/AuthContext';
import {StatusBadge,PriorityBadge,Cat,Spinner,Empty,Msg,fmt} from '../components/ui';
import {CATS,STATS,PRIS,adminUpdate} from '../services/issues';
export default function Issues({manage}){
  const {isAdmin,user}=useAuth();const {issues,loading,error}=useIssues();const base=isAdmin?'/admin':'/app';
  const [q,setQ]=useState(''),[c,setC]=useState(''),[s,setS]=useState(''),[p,setP]=useState(''),[m,setM]=useState(null);
  const list=issues.filter(i=>(!q||i.issueId.toLowerCase().includes(q.toLowerCase())||i.title.toLowerCase().includes(q.toLowerCase()))&&(!c||i.category===c)&&(!s||i.status===s)&&(!p||i.priority===p));
  const any=q||c||s||p;
  const quick=async(i,patch)=>{try{await adminUpdate(i,{status:i.status,priority:i.priority,adminRemarks:i.adminRemarks,...patch},null,user.uid);setM({ok:true,text:`${i.issueId} updated`});}catch(e){setM({ok:false,text:e.message});}};
  const Sel=({v,set,opts,ph})=><select className="input w-auto" value={v} onChange={e=>set(e.target.value)}><option value="">{ph}</option>{opts.map(o=><option key={o}>{o}</option>)}</select>;
  return <div><h1 className="text-3xl mb-6">{manage?'Manage Issues':isAdmin?'All Complaints':'My Complaints'}</h1>
    <div className="card mb-5 flex flex-wrap items-center gap-3"><div className="relative flex-1 min-w-[200px]"><Search size={16} className="absolute left-3 top-3.5 text-slate-400"/><input className="input pl-9" placeholder="Search by ID or title" value={q} onChange={e=>setQ(e.target.value)}/></div>
      <Sel v={c} set={setC} opts={CATS} ph="All categories"/><Sel v={s} set={setS} opts={STATS} ph="All statuses"/><Sel v={p} set={setP} opts={PRIS} ph="All priorities"/>
      {any&&<button className="btn-s" onClick={()=>{setQ('');setC('');setS('');setP('');}}><X size={16}/>Clear all filters</button>}</div>
    <Msg m={m}/>{error&&<Msg m={{text:error}}/>}
    {loading?<Spinner/>:!list.length?<Empty text={any?'No complaints match these filters.':'No complaints yet.'}/>:
    <div className="card overflow-x-auto p-0"><table className="w-full text-sm"><thead className="bg-sky text-left text-navy"><tr>{['ID','Title','Category','Priority','Status','Date',''].map(h=><th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
      <tbody>{list.map(i=><tr key={i.issueId} className="border-t border-blue-50">
        <td className="px-4 py-3 font-semibold text-electric whitespace-nowrap">{i.issueId}{i.demo&&<span className="ml-1 text-[10px] text-slate-400">DEMO</span>}</td>
        <td className="px-4 py-3 max-w-[220px] truncate">{i.title}</td><td className="px-4 py-3"><Cat c={i.category}/></td>
        <td className="px-4 py-3">{manage?<Sel v={i.priority} set={v=>quick(i,{priority:v})} opts={PRIS} ph=""/>:<PriorityBadge p={i.priority}/>}</td>
        <td className="px-4 py-3">{manage?<Sel v={i.status} set={v=>quick(i,{status:v})} opts={STATS} ph=""/>:<StatusBadge s={i.status}/>}</td>
        <td className="px-4 py-3 whitespace-nowrap">{fmt(i.createdAt)}</td><td className="px-4 py-3"><Link className="font-semibold text-electric" to={`${base}/${isAdmin?'issue':'track'}/${i.issueId}`}>Open</Link></td></tr>)}</tbody></table></div>}</div>}
