import {useEffect,useState} from 'react';
import {doc,onSnapshot} from 'firebase/firestore';
import {MapPin,Calendar,CheckCircle2,Circle,ThumbsUp,RotateCcw,Lightbulb} from 'lucide-react';
import {db} from '../firebase/config';import {useAuth} from '../context/AuthContext';
import {StatusBadge,PriorityBadge,Cat,Spinner,Msg,fmt,Field} from './ui';
import {STATS,PRIS,adminUpdate,support,confirmResolved,reopen} from '../services/issues';
import {suggestPriority} from '../utils/priority';

export default function IssueView({id}){
  const {user,isAdmin}=useAuth();const [i,setI]=useState(undefined),[m,setM]=useState(null),[busy,setBusy]=useState(false);
  const [f,setF]=useState({status:'Pending',priority:'Low',adminRemarks:''}),[file,setFile]=useState(null);
  useEffect(()=>onSnapshot(doc(db,'issues',id),s=>{const d=s.exists()?s.data():null;setI(d);if(d)setF({status:d.status,priority:d.priority,adminRemarks:d.adminRemarks});},()=>setI(null)),[id]);
  if(i===undefined)return <Spinner/>;
  if(!i)return <div className="card text-center text-slate-500">No complaint found with ID <b>{id}</b>. Check the ID and try again.</div>;
  const run=async(fn,ok)=>{setBusy(true);setM(null);try{await fn();setM({ok:true,text:ok});}catch(e){setM({ok:false,text:e.message});}setBusy(false);};
  const reached=STATS.map(s=>i.statusHistory.find(h=>h.status===s));
  const owner=i.userId===user.uid,supported=i.supporterIds.includes(user.uid),sug=suggestPriority(i.title+' '+i.description);
  return <div className="space-y-5">
    <div className="card">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="text-sm font-bold text-electric">{i.issueId} {i.demo&&<span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500">DEMO DATA</span>}</div><h2 className="mt-1 text-2xl">{i.title}</h2></div>
        <div className="flex gap-2"><StatusBadge s={i.status}/><PriorityBadge p={i.priority}/></div></div>
      <p className="mt-3 text-slate-600">{i.description}</p>
      <div className="mt-4 flex flex-wrap gap-5 text-sm"><Cat c={i.category}/><span className="flex items-center gap-1.5"><MapPin size={16}/>{i.location}</span><span className="flex items-center gap-1.5"><Calendar size={16}/>{fmt(i.createdAt)}</span><span className="flex items-center gap-1.5 font-semibold text-electric"><ThumbsUp size={16}/>{i.supporterIds.length} support</span></div>
      {!owner&&!isAdmin&&<button disabled={supported||busy} onClick={()=>run(()=>support(i.issueId,user.uid),'Thanks – your support was added.')} className={`mt-4 ${supported?'btn border border-electric bg-blue-50 text-electric':'btn-p'}`}><ThumbsUp size={16} fill={supported?'currentColor':'none'}/>{supported?'You support this':'I HAVE THIS PROBLEM TOO'} · {i.supporterIds.length}</button>}
    </div>
    <div className="card"><h3 className="mb-4">Progress timeline</h3>
      <div className="grid gap-4 sm:grid-cols-3">{STATS.map((s,k)=><div key={s} className={`rounded-xl border p-4 ${reached[k]?'border-electric bg-blue-50':'border-slate-200'}`}>
        <div className="flex items-center gap-2 font-bold text-navy">{reached[k]?<CheckCircle2 className="text-electric" size={18}/>:<Circle className="text-slate-300" size={18}/>}{s}</div>
        <div className="mt-1 text-xs text-slate-500">{reached[k]?fmt(reached[k].at):'Waiting'}</div></div>)}</div>
      <h4 className="mt-5 mb-2 font-bold text-navy">Status history</h4>
      <ul className="space-y-2 text-sm">{[...i.statusHistory].reverse().map((h,k)=><li key={k} className="flex gap-3"><StatusBadge s={h.status}/><span className="text-slate-600">{h.note}</span><span className="ml-auto shrink-0 text-slate-400">{fmt(h.at)}</span></li>)}</ul>
      <div className="mt-4 rounded-xl bg-sky p-3 text-sm"><b className="text-navy">Administrator remarks: </b>{i.adminRemarks||'No remarks yet.'}</div></div>
    {(i.photoURL||i.resolutionPhotoURL)&&<div className="card grid gap-4 sm:grid-cols-2">
      {i.photoURL&&<div><h4 className="mb-2 font-bold text-navy">Reported photo</h4><img src={i.photoURL} alt="Reported issue" className="rounded-xl max-h-64 w-full object-cover"/></div>}
      {i.resolutionPhotoURL&&<div><h4 className="mb-2 font-bold text-navy">Resolution proof</h4><img src={i.resolutionPhotoURL} alt="Resolution proof" className="rounded-xl max-h-64 w-full object-cover"/></div>}</div>}
    {owner&&!isAdmin&&i.status==='Resolved'&&<div className="card"><h3>Is this really fixed?</h3><p className="mt-1 text-sm text-slate-500">{i.studentConfirmed?'You confirmed this fix. Thank you!':'Review the proof above and let us know.'}</p>
      {!i.studentConfirmed&&<div className="mt-3 flex gap-3"><button disabled={busy} onClick={()=>run(()=>confirmResolved(i.issueId),'Confirmed – thank you!')} className="btn-p"><CheckCircle2 size={16}/>Yes, it is resolved</button><button disabled={busy} onClick={()=>run(()=>reopen(i.issueId),'Complaint reopened.')} className="btn-s"><RotateCcw size={16}/>Request reopen</button></div>}</div>}
    {isAdmin&&<div className="card space-y-4"><h3>Admin update</h3>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Status"><select className="input" value={f.status} onChange={e=>setF({...f,status:e.target.value})}>{STATS.map(s=><option key={s}>{s}</option>)}</select></Field>
        <Field label="Priority"><select className="input" value={f.priority} onChange={e=>setF({...f,priority:e.target.value})}>{PRIS.map(s=><option key={s}>{s}</option>)}</select></Field></div>
      {sug&&sug.level!==f.priority&&<button onClick={()=>setF({...f,priority:sug.level})} className="flex items-center gap-2 text-sm text-electric"><Lightbulb size={16}/>Rule-based suggestion: {sug.level} – {sug.reason} (click to apply)</button>}
      <Field label="Remarks for the student"><textarea rows={3} className="input" value={f.adminRemarks} onChange={e=>setF({...f,adminRemarks:e.target.value})}/></Field>
      <Field label="Resolution photo (after repair)"><input type="file" accept="image/*" onChange={e=>setFile(e.target.files[0])} className="input"/></Field>
      <button disabled={busy} className="btn-p" onClick={()=>run(async()=>{await adminUpdate(i,f,file,user.uid);setFile(null);},'Complaint updated – student sees it instantly.')}>{busy?'Saving…':'Save changes'}</button></div>}
    <Msg m={m}/>
  </div>;
}