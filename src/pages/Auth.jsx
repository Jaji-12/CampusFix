import {useState,useEffect} from 'react';
import {useNavigate,useSearchParams} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';import {Logo} from '../components/Layout';import {Field,Msg} from '../components/ui';
export default function Auth(){
  const [sp]=useSearchParams();const nav=useNavigate();const {user,login,register}=useAuth();
  const [reg,setReg]=useState(sp.get('mode')==='register'),[f,setF]=useState({name:'',email:'',password:''}),[err,setErr]=useState({}),[m,setM]=useState(null),[busy,setBusy]=useState(false);
  useEffect(()=>{if(user)nav(user.role==='admin'?'/admin':'/app',{replace:true});},[user]);
  const submit=async e=>{e.preventDefault();const x={};
    if(reg&&f.name.trim().length<2)x.name='Enter your full name';
    if(!/^\S+@\S+\.\S+$/.test(f.email))x.email='Enter a valid email';
    if(f.password.length<6)x.password='Use at least 6 characters';
    setErr(x);if(Object.keys(x).length)return;setBusy(true);setM(null);
    try{reg?await register(f.name.trim(),f.email,f.password):await login(f.email,f.password);}catch(er){setM({ok:false,text:er.code?.replace('auth/','').replace(/-/g,' ')||er.message});}setBusy(false);};
  const set=k=>e=>setF({...f,[k]:e.target.value});
  return <div className="grid min-h-screen place-items-center p-4"><form onSubmit={submit} className="card w-full max-w-md space-y-4"><Logo/>
    <h2 className="text-2xl">{reg?'Create your student account':'Welcome back'}</h2>
    {reg&&<Field label="Full name" error={err.name}><input className="input" value={f.name} onChange={set('name')}/></Field>}
    <Field label="Email" error={err.email}><input className="input" type="email" value={f.email} onChange={set('email')}/></Field>
    <Field label="Password" error={err.password}><input className="input" type="password" value={f.password} onChange={set('password')}/></Field>
    <Msg m={m}/><button className="btn-p w-full" disabled={busy}>{busy?'Please wait…':reg?'Create account':'Log in'}</button>
    <button type="button" onClick={()=>setReg(!reg)} className="w-full text-sm text-electric">{reg?'Already have an account? Log in':'New here? Create a student account'}</button></form></div>}
