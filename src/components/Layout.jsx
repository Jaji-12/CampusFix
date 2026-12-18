import {NavLink,Outlet,Link} from 'react-router-dom';
import {LayoutDashboard,FilePlus2,ListChecks,Search,Inbox,Settings2,BarChart3,LogOut,Megaphone,Radar,ThumbsUp} from 'lucide-react';
import {useAuth} from '../context/AuthContext';import Bell from './Bell';
export const Logo=({dark})=><Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-navy"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-electric to-cyan-400 text-white"><Megaphone size={18}/></span>Campus<span className="text-electric">Fix</span></Link>;
const student=[['/app','Overview',LayoutDashboard],['/app/report','Report an Issue',FilePlus2],['/app/complaints','My Complaints',ListChecks],['/app/community','Community',ThumbsUp],['/app/track','Track Issue',Search]];
const admin=[['/admin','Overview',LayoutDashboard],['/admin/all','All Complaints',Inbox],['/admin/manage','Manage Issues',Settings2],['/admin/analytics','Analytics',BarChart3],['/admin/pulse','Campus Pulse',Radar]];
export default function Layout(){
  const {user,isAdmin,logout}=useAuth();const links=isAdmin?admin:student;
  return <div className="min-h-screen md:flex">
    <aside className="border-b border-blue-100 bg-white md:w-64 md:border-b-0 md:border-r md:min-h-screen md:sticky md:top-0 md:h-screen flex md:flex-col">
      <div className="p-4 md:p-6 hidden sm:block"><Logo/></div>
      <nav className="flex flex-1 gap-1 overflow-x-auto p-2 md:flex-col md:p-4">
        {links.map(([to,l,I])=><NavLink key={to} to={to} end={to==='/app'||to==='/admin'} className={({isActive})=>`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${isActive?'bg-electric text-white shadow-md shadow-blue-500/25':'text-slate-600 hover:bg-sky'}`}><I size={18}/>{l}</NavLink>)}
      </nav>
      <div className="hidden md:block border-t border-blue-100 p-4"><div className="mb-3 text-sm"><div className="font-bold text-navy">{user.name}</div><div className="text-slate-500">{isAdmin?'Administrator':'Student'}</div></div>
        <button onClick={logout} className="btn-s w-full"><LogOut size={16}/>Log out</button></div>
      <button onClick={logout} className="btn-s m-2 md:hidden shrink-0"><LogOut size={16}/></button>
    </aside>
    <main className="flex-1 p-4 sm:p-8 max-w-6xl"><div className="mb-4 flex justify-end"><Bell/></div><Outlet/></main>
  </div>;
}