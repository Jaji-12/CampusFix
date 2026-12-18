import {useParams,Link} from 'react-router-dom';import IssueView from '../components/IssueView';
export default function AdminIssue(){const {id}=useParams();return <div><Link to="/admin/all" className="text-sm text-electric">← Back to all complaints</Link><div className="mt-4"><IssueView id={id}/></div></div>}
