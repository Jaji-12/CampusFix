import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {collection,onSnapshot} from 'firebase/firestore';
import {ThumbsUp,Search,MapPin,Users} from 'lucide-react';
import {db} from '../firebase/config';import {useAuth} from '../context/AuthContext';
import {Spinner,Empty,Msg,Cat,StatusBadge,PriorityBadge,fmt} from '../components/ui';
import {CATS,support} from '../services/issues';
export default function Community(){
  const {user}=useAuth();
  const [issues,setIssues]=useState(null),[err,setErr]=useState(''),[q,setQ]=useState(''),[c,setC]=useState(''),[hideDone,setHide]=useState(true),[busy,setBusy]=useState(''),[m,setM]=useState(null);
  useEffect(()=>onSnapshot(collection(db,'issues'),
    s=>setIssues(s.docs.map(d=>d.data()).sort((a,b)=>(b.supporterIds?.length||0)-(a.supporterIds?.length||0)||b.createdAt-a.createdAt)),
    e=>{setErr(e.message);setIssues([]);}),[]);
  if(!issues)return <Spinner/>;
  const list=issues.filter(i=>(!hideDone||i.status!=='Resolved')&&(!c||i.category===c)&&(!q||(i.title+i.location+i.issueId).toLowerCase().includes(q.toLowerCase())));
  const like=async i=>{setBusy(i.issueId);setM(null);try{await support(i.issueId,user.uid);}catch(e){setM({ok:false,text:e.message});}setBusy('');};
  return <div><h1 className="text-3xl">Community Issues</h1>
    <p className="mb-6 mt-1 text-slate-600">Facing the same problem? Give it a thumbs up so the administration sees how many students are affected.</p>
    <div className="card mb-5 flex flex-wrap items-center gap-3"><div className="relative min-w-[200px] flex-1"><Search size={16} className="absolute left-3 top-3.5 text-slate-400"/><input className="input pl-9" placeholder="Search by title, location or ID" value={q} onChange={e=>setQ(e.target.value)}/></div>
      <select className="input w-auto" value={c} onChange={e=>setC(e.target.value)}><option value="">All categories</option>{CATS.map(x=><option key={x}>{x}</option>)}</select>
      <label className="flex items-center gap-2 text-sm font-semibold text-navy"><input type="checkbox" checked={hideDone} onChange={e=>setHide(e.target.checked)}/>Hide resolved</label></div>
    <Msg m={m}/>{err&&<Msg m={{text:err}}/>}
    {!list.length?<Empty text="No community issues match your search."/>:<div className="mt-4 grid gap-4 md:grid-cols-2">{list.map(i=>{
      const n=i.supporterIds?.length||0,mine=i.userId===user.uid,done=i.supporterIds?.includes(user.uid);
      return <div key={i.issueId} className="card flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2"><Link to={`/app/track/${i.issueId}`} className="text-sm font-bold text-electric">{i.issueId}</Link><div className="flex gap-2"><StatusBadge s={i.status}/><PriorityBadge p={i.priority}/></div></div>
        <h3 className="text-lg">{i.title}</h3>
        <div className="flex flex-wrap gap-4 text-sm text-slate-600"><Cat c={i.category}/><span className="flex items-center gap-1.5"><MapPin size={15}/>{i.location}</span><span>{fmt(i.createdAt)}</span></div>
        <div className="mt-auto flex items-center justify-between border-t border-blue-50 pt-3">
          <span className="flex items-center gap-2 text-sm text-slate-600"><Users size={16} className="text-electric"/><b className="text-navy">{n}</b> {n===1?'student supports':'students support'} this</span>
          <button disabled={mine||done||busy===i.issueId} onClick={()=>like(i)} className={done?'btn bg-blue-50 text-electric border border-electric':'btn-p'} title={mine?'This is your own complaint':done?'You already supported this':'I have this problem too'}>
            <ThumbsUp size={16} fill={done?'currentColor':'none'}/>{mine?'Your issue':done?'Supported':'Me too'} · {n}</button></div></div>;})}</div>}</div>;
}