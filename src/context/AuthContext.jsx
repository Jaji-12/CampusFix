import {createContext,useContext,useEffect,useState} from 'react';
import {onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,updateProfile,signOut} from 'firebase/auth';
import {doc,onSnapshot,setDoc} from 'firebase/firestore';
import {auth,db} from '../firebase/config';
const Ctx=createContext();export const useAuth=()=>useContext(Ctx);
export function AuthProvider({children}){
  const [fu,setFu]=useState(null),[profile,setProfile]=useState(null),[loading,setLoading]=useState(true);
  useEffect(()=>{let un=()=>{};const off=onAuthStateChanged(auth,u=>{un();setFu(u);
    if(!u){setProfile(null);setLoading(false);return;}
    un=onSnapshot(doc(db,'users',u.uid),s=>{setProfile(s.exists()?s.data():null);setLoading(false);},()=>setLoading(false));});
    return()=>{off();un();};},[]);
  const login=(e,p)=>signInWithEmailAndPassword(auth,e,p);
  const register=async(name,e,p)=>{const c=await createUserWithEmailAndPassword(auth,e,p);await updateProfile(c.user,{displayName:name});
    await setDoc(doc(db,'users',c.user.uid),{uid:c.user.uid,name,email:e,role:'student'});};
  const user=fu&&profile?{uid:fu.uid,...profile}:null;
  return <Ctx.Provider value={{user,loading,isAdmin:profile?.role==='admin',login,register,logout:()=>signOut(auth)}}>{children}</Ctx.Provider>;
}
