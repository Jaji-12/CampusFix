import {useEffect,useState} from 'react';
import {collection,query,where,onSnapshot} from 'firebase/firestore';
import {db} from '../firebase/config';import {useAuth} from '../context/AuthContext';
export function useIssues(){
  const {user,isAdmin}=useAuth();const [s,set]=useState({issues:[],loading:true,error:''});
  useEffect(()=>{if(!user)return;
    const q=isAdmin?collection(db,'issues'):query(collection(db,'issues'),where('userId','==',user.uid));
    return onSnapshot(q,sn=>set({issues:sn.docs.map(d=>d.data()).sort((a,b)=>b.createdAt-a.createdAt),loading:false,error:''}),e=>set({issues:[],loading:false,error:e.message}));
  },[user?.uid,isAdmin]);
  return s;
}
