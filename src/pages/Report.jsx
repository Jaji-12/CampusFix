import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Lightbulb} from 'lucide-react';
import {Field,Msg,Cat} from '../components/ui';import {useAuth} from '../context/AuthContext';
import {CATS,PRIS,createIssue} from '../services/issues';import {suggestPriority} from '../utils/priority';import {BUILDINGS} from '../utils/campus';
export default function Report(){
  const {user}=useAuth();const nav=useNavigate();
  const [f,setF]=useState({title:'',description:'',location:'',building:'',category:'',priority:'Medium'}),[file,setFile]=useState(null),[err,setErr]=useState({}),[m,setM]=useState(null),[busy,setBusy]=useState(false);
  const sug=suggestPriority(f.title+' '+f.description),set=k=>e=>setF({...f,[k]:e.target.value});
  const submit=async e=>{e.preventDefault();const x={};
    if(f.title.trim().length<5)x.title='Title must be at least 5 characters';
    if(f.description.trim().length<15)x.description='Describe the issue in at least 15 characters';
    if(!f.location.trim())x.location='Enter the campus location';if(!f.category)x.category='Choose a category';
    if(file&&file.size>5*1024*1024)x.file='Photo must be under 5 MB';
    setErr(x);if(Object.keys(x).length)return;setBusy(true);setM(null);
    try{const id=await createIssue(user,f,file);setM({ok:true,text:`Submitted! Your complaint ID is ${id}. Opening it…`});setTimeout(()=>nav(`/app/track/${id}`),1800);}
    catch(er){setM({ok:false,text:er.message});setBusy(false);}};
  return <div className="max-w-2xl"><h1 className="text-3xl mb-6">Report an Issue</h1><form onSubmit={submit} className="card space-y-5">
    <Field label="Issue title" error={err.title}><input className="input" placeholder="e.g. Projector not working in Room 204" value={f.title} onChange={set('title')}/></Field>
    <Field label="Detailed description" error={err.description}><textarea rows={4} className="input" value={f.description} onChange={set('description')}/></Field>
    <Field label="Campus location" error={err.location}><input className="input" placeholder="Room 204, Block A" value={f.location} onChange={set('location')}/></Field>
    <Field label="Campus building"><select className="input" value={f.building} onChange={set('building')}><option value="">Not sure / other</option>{BUILDINGS.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
    <Field label="Category" error={err.category}><div className="grid grid-cols-2 gap-3">{CATS.map(c=><button type="button" key={c} onClick={()=>setF({...f,category:c})} className={`rounded-xl border p-3 text-left ${f.category===c?'border-electric bg-blue-50 ring-2 ring-electric/30':'border-blue-200'}`}><Cat c={c}/></button>)}</div></Field>
    <Field label="Priority"><div className="flex gap-3">{PRIS.map(p=><button type="button" key={p} onClick={()=>setF({...f,priority:p})} className={`flex-1 rounded-xl border py-2 text-sm font-semibold ${f.priority===p?'border-electric bg-electric text-white':'border-blue-200 text-navy'}`}>{p}</button>)}</div>
      {sug&&<button type="button" onClick={()=>setF({...f,priority:sug.level})} className="mt-2 flex items-center gap-2 text-left text-sm text-electric"><Lightbulb size={16} className="shrink-0"/>Suggested: {sug.level}. {sug.reason} Click to apply.</button>}</Field>
    <Field label="Photo (optional)" error={err.file}><input type="file" accept="image/*" className="input" onChange={e=>setFile(e.target.files[0])}/></Field>
    <Msg m={m}/><button className="btn-p w-full" disabled={busy}>{busy?'Submitting…':'Submit complaint'}</button></form></div>}