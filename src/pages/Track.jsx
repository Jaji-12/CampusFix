import {useState} from 'react';
import {useParams,useNavigate} from 'react-router-dom';
import IssueView from '../components/IssueView';
export default function Track(){
  const {id}=useParams(),nav=useNavigate(),[v,setV]=useState(id||'');
  return <div><h1 className="text-3xl mb-6">Track Issue</h1>
    <form className="card mb-5 flex gap-3" onSubmit={e=>{e.preventDefault();if(v.trim())nav(`/app/track/${v.trim().toUpperCase()}`);}}><input className="input" placeholder="Enter complaint ID, e.g. CF-2026-0001" value={v} onChange={e=>setV(e.target.value)}/><button className="btn-p">Track</button></form>
    {id&&<IssueView id={id}/>}</div>}
