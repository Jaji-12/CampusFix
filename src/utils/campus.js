export const COLORS={green:'#10b981',yellow:'#eab308',orange:'#f97316',red:'#ef4444'};
export const BUILDINGS=[
 {id:'blockA',name:'Academic Block A',short:'Block A',x:40,y:40,w:160,h:100,kw:['block a','a block','a-block']},
 {id:'blockB',name:'Academic Block B',short:'Block B',x:230,y:40,w:160,h:100,kw:['block b','b block','b-block']},
 {id:'labs',name:'Computer Laboratories',short:'Labs',x:420,y:40,w:160,h:100,kw:['lab','computer']},
 {id:'library',name:'Library',short:'Library',x:610,y:40,w:160,h:100,kw:['library']},
 {id:'auditorium',name:'Main Auditorium',short:'Auditorium',x:40,y:190,w:160,h:100,kw:['auditorium','seminar hall']},
 {id:'admin',name:'Administrative Block',short:'Admin',x:230,y:190,w:160,h:100,kw:['admin','office']},
 {id:'cafeteria',name:'Cafeteria',short:'Cafeteria',x:420,y:190,w:160,h:100,kw:['cafeteria','canteen']},
 {id:'washrooms',name:'Student Washrooms',short:'Washrooms',x:610,y:190,w:160,h:100,kw:['washroom','toilet','restroom']},
 {id:'parking',name:'Parking Area',short:'Parking',x:40,y:340,w:350,h:110,kw:['parking']},
 {id:'sports',name:'Sports Ground',short:'Sports',x:420,y:340,w:350,h:110,kw:['sports','playground','ground','stadium']}];
// 1) explicit building field (new reports)  2) keyword match on location, then title (older reports)
export function resolveBuilding(i){
  if(BUILDINGS.some(b=>b.id===i.building)) return i.building;
  for(const t of [i.location,i.title]){const s=(t||'').toLowerCase();
    const b=BUILDINGS.find(b=>b.kw.some(k=>new RegExp('\\b'+k).test(s)));if(b)return b.id;}
  return null;
}
export function group(list){const byB={},unmapped=[];BUILDINGS.forEach(b=>byB[b.id]=[]);
  list.forEach(i=>{const id=resolveBuilding(i);id?byB[id].push(i):unmapped.push(i);});return {byB,unmapped};}
const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0];
export function statsFor(list){
  const open=list.filter(i=>i.status!=='Resolved'),oc={},ac={},aff=new Set();
  open.forEach(i=>{oc[i.category]=(oc[i.category]||0)+1;aff.add(i.userId);(i.supporterIds||[]).forEach(s=>aff.add(s));});
  list.forEach(i=>ac[i.category]=(ac[i.category]||0)+1);
  const high=open.filter(i=>i.priority==='High').length,t=top(oc),repeated=!!t&&t[1]>=2;
  return {total:list.length,pending:list.filter(i=>i.status==='Pending').length,progress:list.filter(i=>i.status==='In Progress').length,
    resolved:list.length-open.length,open:open.length,high,affected:aff.size,topCat:top(ac)?.[0]||'—',openTopCat:t?.[0],repeated,
    score:open.length*2+high*3+aff.size+(repeated?2:0),isHotspot:open.length>=2||high>=1||repeated};
}
// Colour rules (shown in legend): 0 open=green, 1=yellow, 2-3 or any high=orange, 4+ or 2+ high or 2+ open with a high=red
export const heat=s=>s.open===0?'green':(s.open>=4||s.high>=2||(s.open>=2&&s.high>=1))?'red':(s.open>=2||s.high>=1)?'orange':'yellow';
const BYCAT={Lab:'Schedule an equipment inspection of the labs',Classroom:'Inspect classroom facilities and projectors','Wi-Fi':'Check access points and network switches',Maintenance:'Assign a maintenance crew for a site visit'};
export const advice=s=>s.high>0?'Send staff today – a high-priority issue is still open':s.repeated?(BYCAT[s.openTopCat]||'Investigate the repeated '+s.openTopCat+' complaints'):'Review and assign the pending complaints';