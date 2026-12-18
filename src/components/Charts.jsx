import {PieChart,Pie,Cell,Tooltip,ResponsiveContainer,BarChart,Bar,XAxis,YAxis,CartesianGrid,Legend} from 'recharts';
const COL={Pending:'#f59e0b','In Progress':'#1d6bff',Resolved:'#10b981',Low:'#94a3b8',Medium:'#f97316',High:'#ef4444'};
const PAL=['#1d6bff','#06b6d4','#0b1f4d','#60a5fa'];
export const count=(arr,key,vals)=>vals.map(v=>({name:v,value:arr.filter(i=>i[key]===v).length}));
export const Pie_=({title,data})=><div className="card"><h3 className="mb-2 text-base">{title}</h3>{data.every(d=>!d.value)?<p className="py-16 text-center text-sm text-slate-400">No data yet</p>:
 <ResponsiveContainer width="100%" height={240}><PieChart><Pie data={data.filter(d=>d.value)} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>{data.filter(d=>d.value).map((d,i)=><Cell key={d.name} fill={COL[d.name]||PAL[i%4]}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer>}</div>;
export const Bar_=({title,data})=><div className="card"><h3 className="mb-2 text-base">{title}</h3><ResponsiveContainer width="100%" height={240}><BarChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0"/><XAxis dataKey="name"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="value" fill="#1d6bff" radius={[8,8,0,0]}/></BarChart></ResponsiveContainer></div>;
