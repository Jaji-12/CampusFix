import {useState} from 'react';
import {Link} from 'react-router-dom';
import {ClipboardList,Clock,Loader2,CheckCircle2,Flame,Database} from 'lucide-react';
import {useIssues} from '../services/useIssues';import {useAuth} from '../context/AuthContext';
import {Stat,Spinner,Empty,StatusBadge,PriorityBadge,Msg,fmt} from '../components/ui';
import {Pie_,Bar_,count} from '../components/Charts';import {CATS,STATS,PRIS,seedDemo} from '../services/issues';
export default function Dashboard({analytics}){
  const {user,isAdmin}=useAuth();const {issues,loading,error}=useIssues();const [m,setM]=useState(null);
  if(loading)return <Spinner/>;
  const n=s=>issues.filter(i=>i.status===s).length;
  const activity=issues.flatMap(i=>i.statusHistory.map(h=>({...h,id:i.issueId,title:i.title}))).sort((a,b)=>b.at-a.at).slice(0,6);
  const charts=<div className="grid gap-5 lg:grid-cols-2"><Bar_ title="Complaints by category" data={count(issues,'category',CATS)}/><Pie_ title="Status distribution" data={count(issues,'status',STATS)}/>{analytics&&<Pie_ title="Priority distribution" data={count(issues,'priority',PRIS)}/>}</div>;
  if(analytics)return <div><h1 className="text-3xl mb-6">Analytics</h1>{charts}<div className="card mt-5">Resolution rate: <b className="text-navy">{issues.length?Math.round(n('Resolved')/issues.length*100):0}%</b> of {issues.length} complaints.</div></div>;
  return <div className="space-y-6"><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">{isAdmin?'Admin overview':`Hello, ${user.name.split(' ')[0]}`}</h1>
    {isAdmin?<button className="btn-s" onClick={async()=>{try{await seedDemo(user.uid);setM({ok:true,text:'Demo data loaded (labelled DEMO).'});}catch(e){setM({ok:false,text:e.message});}}}><Database size={16}/>Load demo data</button>:<Link to="/app/report" className="btn-p">Report an Issue</Link>}</div>
    <Msg m={m}/>{error&&<Msg m={{text:error}}/>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label={isAdmin?'Total complaints':'Total reported'} value={issues.length} icon={ClipboardList}/><Stat label="Pending" value={n('Pending')} icon={Clock} tone="text-amber-600 bg-amber-50"/><Stat label="In progress" value={n('In Progress')} icon={Loader2}/><Stat label="Resolved" value={n('Resolved')} icon={CheckCircle2} tone="text-emerald-600 bg-emerald-50"/>
      {isAdmin&&<Stat label="High priority" value={issues.filter(i=>i.priority==='High').length} icon={Flame} tone="text-red-600 bg-red-50"/>}</div>
    {charts}
    <div className="grid gap-5 lg:grid-cols-2"><div className="card"><h3 className="mb-3 text-base">Recent complaints</h3>{!issues.length?<p className="text-sm text-slate-400">Nothing here yet.</p>:<ul className="space-y-3">{issues.slice(0,5).map(i=><li key={i.issueId}><Link to={isAdmin?`/admin/issue/${i.issueId}`:`/app/track/${i.issueId}`} className="flex items-center gap-3 text-sm"><span className="font-semibold text-electric">{i.issueId}</span><span className="truncate flex-1">{i.title}</span><PriorityBadge p={i.priority}/><StatusBadge s={i.status}/></Link></li>)}</ul>}</div>
      {isAdmin&&<div className="card"><h3 className="mb-3 text-base">Recent activity</h3>{!activity.length?<p className="text-sm text-slate-400">No activity.</p>:<ul className="space-y-3 text-sm">{activity.map((a,k)=><li key={k} className="flex gap-2"><StatusBadge s={a.status}/><span className="flex-1 truncate">{a.id}: {a.note}</span><span className="text-slate-400 shrink-0">{fmt(a.at)}</span></li>)}</ul>}</div>}</div></div>}
