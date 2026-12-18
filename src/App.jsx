import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom';
import {AuthProvider,useAuth} from './context/AuthContext';
import Layout from './components/Layout';import {Spinner} from './components/ui';
import Landing from './pages/Landing';import Auth from './pages/Auth';import Dashboard from './pages/Dashboard';import Report from './pages/Report';
import Issues from './pages/Issues';import Track from './pages/Track';import AdminIssue from './pages/AdminIssue';import CampusPulse from './pages/CampusPulse';import Community from './pages/Community';
function Guard({role}){const {user,loading}=useAuth();
  if(loading)return <Spinner/>;if(!user)return <Navigate to="/login" replace/>;
  if((user.role==='admin')!==(role==='admin'))return <Navigate to={user.role==='admin'?'/admin':'/app'} replace/>;
  return <Layout/>;}
export default function App(){return <BrowserRouter><AuthProvider><Routes>
  <Route path="/" element={<Landing/>}/><Route path="/login" element={<Auth/>}/>
  <Route path="/app" element={<Guard role="student"/>}><Route index element={<Dashboard/>}/><Route path="report" element={<Report/>}/><Route path="complaints" element={<Issues/>}/><Route path="community" element={<Community/>}/><Route path="track" element={<Track/>}/><Route path="track/:id" element={<Track/>}/></Route>
  <Route path="/admin" element={<Guard role="admin"/>}><Route index element={<Dashboard/>}/><Route path="all" element={<Issues/>}/><Route path="manage" element={<Issues manage/>}/><Route path="analytics" element={<Dashboard analytics/>}/><Route path="pulse" element={<CampusPulse/>}/><Route path="issue/:id" element={<AdminIssue/>}/></Route>
  <Route path="*" element={<Navigate to="/" replace/>}/></Routes></AuthProvider></BrowserRouter>}