import {collection,doc,runTransaction,updateDoc,setDoc,addDoc,arrayUnion,getDoc} from 'firebase/firestore';
import {db} from '../firebase/config';
export const CATS=['Lab','Classroom','Wi-Fi','Maintenance'];
export const PRIS=['Low','Medium','High'];
export const STATS=['Pending','In Progress','Resolved'];

// Photos are resized and stored inside Firestore (no Firebase Storage / paid plan needed)
export async function uploadPhoto(file){
  if(!file) return '';
  const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('Could not read this image'));i.src=URL.createObjectURL(file);});
  const k=Math.min(1,800/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',0.7);
}
const notify=(n)=>addDoc(collection(db,'notifications'),{forRole:'',userId:'',read:false,createdAt:Date.now(),...n});
// Transaction on a counter doc => unique sequential IDs even under concurrent submissions
export async function createIssue(user,f,file){
  const photoURL=await uploadPhoto(file);
  const counter=doc(db,'counters','issues');
  return runTransaction(db,async t=>{
    const s=await t.get(counter); const n=(s.exists()?s.data().value:0)+1;
    const id=`CF-${new Date().getFullYear()}-${String(n).padStart(4,'0')}`; const now=Date.now();
    t.set(counter,{value:n});
    t.set(doc(collection(db,'notifications')),{forRole:'admin',userId:'',issueId:id,message:`New ${f.priority} priority complaint ${id}: ${f.title.trim()}`,read:false,createdAt:now});
    t.set(doc(db,'issues',id),{issueId:id,title:f.title.trim(),description:f.description.trim(),location:f.location.trim(),building:f.building||'',category:f.category,priority:f.priority,status:'Pending',userId:user.uid,userName:user.name,createdAt:now,photoURL,resolutionPhotoURL:'',adminRemarks:'',supporterIds:[],studentConfirmed:false,demo:false,statusHistory:[{status:'Pending',at:now,note:'Complaint submitted'}]});
    return id;
  });
}
export async function adminUpdate(issue,{status,priority,adminRemarks},file,uid){
  const patch={priority,adminRemarks};
  if(file) patch.resolutionPhotoURL=await uploadPhoto(file);
  if(status!==issue.status){patch.status=status;patch.studentConfirmed=false;patch.statusHistory=arrayUnion({status,at:Date.now(),note:adminRemarks||`Status changed to ${status}`});}
  await updateDoc(doc(db,'issues',issue.issueId),patch);
  if(status!==issue.status) await notify({userId:issue.userId,issueId:issue.issueId,message:`${issue.issueId} is now ${status}`}).catch(()=>{});
}
export const support=(id,uid)=>updateDoc(doc(db,'issues',id),{supporterIds:arrayUnion(uid)});
export const confirmResolved=id=>updateDoc(doc(db,'issues',id),{studentConfirmed:true});
export const reopen=async(id)=>{await notify({forRole:'admin',issueId:id,message:`Student requested to reopen ${id}`}).catch(()=>{});return updateDoc(doc(db,'issues',id),{status:'Pending',studentConfirmed:false,statusHistory:arrayUnion({status:'Pending',at:Date.now(),note:'Student requested reopening – issue not resolved'})});};
export async function getIssue(id){const s=await getDoc(doc(db,'issues',id.trim().toUpperCase()));return s.exists()?s.data():null;}
export async function seedDemo(uid){
  const d=[['Projector not working in Room 204','Lab','Classroom','High','Room 204, Block A'],['Wi-Fi drops every few minutes','Wi-Fi','Wi-Fi','Medium','Library 2nd floor'],['Loose chair in seminar hall','Classroom','Classroom','Low','Seminar Hall'],['Electricity failure in whole block','Power','Maintenance','High','Block C'],['Lab PCs not booting','Lab','Lab','Medium','CS Lab 3']];
  for(let i=0;i<d.length;i++){const id=`CF-DEMO-000${i+1}`,now=Date.now()-i*86400000;
    await setDoc(doc(db,'issues',id),{issueId:id,title:d[i][0],description:'Demo record: '+d[i][0],location:d[i][4],category:d[i][2],priority:d[i][3],status:'Pending',userId:uid,userName:'Demo Student',createdAt:now,photoURL:'',resolutionPhotoURL:'',adminRemarks:'',supporterIds:[],studentConfirmed:false,demo:true,statusHistory:[{status:'Pending',at:now,note:'Demo complaint submitted'}]});}
}