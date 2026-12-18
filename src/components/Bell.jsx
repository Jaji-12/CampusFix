import {useEffect,useState} from 'react';
import {Bell as BellIcon} from 'lucide-react';import {useNavigate} from 'react-router-dom';
import {collection,query,where,onSnapshot,updateDoc,doc} from 'firebase/firestore';
import {db} from '../firebase/config';import {useAuth} from '../context/AuthContext';import {fmt} from './ui';
export default function Bell(){
  const {user,isAdmin}=useAuth();const nav=useNavigate();const [list,setList]=useState([]),[open,setOpen]=useState(false);
  useEffect(()=>{const q=isAdmin?query(collection(db,'notifications'),where('forRole','==','admin')):query(collection(db,'notifications'),where('userId','==',user.uid));
    return onSnapshot(q,s=>setList(s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.createdAt-a.createdAt).slice(0,15)),()=>{});},[isAdmin,user.uid]);
  const mark=n=>!n.read&&updateDoc(doc(db,'notifications',n.id),{read:true}).catch(()=>{});
  const unread=list.filter(n=>!n.read).length;
  const go=n=>{setOpen(false);mark(n);nav(`${isAdmin?'/admin/issue':'/app/track'}/${n.issueId}`);};
  return <div className="relative"><button onClick={()=>setOpen(!open)} className="btn-s relative" aria-label="Notifications"><BellIcon size={18}/>{unread>0&&<span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">{unread}</span>}</button>
    {open&&<div className="absolute right-0 z-20 mt-2 w-80 max-w-[90vw] rounded-2xl border border-blue-100 bg-white p-2 shadow-xl">
      <div className="flex items-center justify-between px-2 py-1"><b className="text-navy">Notifications</b>{unread>0&&<button className="text-xs text-electric" onClick={()=>list.forEach(mark)}>Mark all read</button>}</div>
      {!list.length?<p className="p-4 text-center text-sm text-slate-400">No notifications yet.</p>:<ul className="max-h-80 overflow-y-auto">{list.map(n=><li key={n.id}><button onClick={()=>go(n)} className={`w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-sky ${n.read?'text-slate-500':'font-semibold text-navy'}`}>{n.message}<div className="text-xs font-normal text-slate-400">{fmt(n.createdAt)}</div></button></li>)}</ul>}</div>}</div>;
}