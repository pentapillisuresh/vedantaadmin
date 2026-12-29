import {Navigate,Route,Routes} from 'react-router-dom'
import {useAuth} from './lib/auth'
import Layout,{flatNav} from './components/layout'
import {Button,Loading,Empty,Panel} from './components/ui'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import Catalogs from './pages/Catalogs'
import Questions from './pages/Questions'
import ExcelUpload from './pages/ExcelUpload'
import Exams from './pages/Exams'
import {Monitoring,Payments,Subscriptions} from './pages/Operations'
import Results,{Leaderboard} from './pages/Results'
import Certificates from './pages/Certificates'
import Sms from './pages/Sms'
import Reports from './pages/Reports'
import {UsersPage,SettingsPage,Support,Audit} from './pages/Administration'
const pages={
 dashboard:<Dashboard/>,students:<Students/>,classes:<Catalogs key="classes" kind="classes"/>,subjects:<Catalogs key="subjects" kind="subjects"/>,topics:<Catalogs key="topics" kind="topics"/>,stages:<Catalogs key="stages" kind="stages"/>,questions:<Questions/>,'excel-upload':<ExcelUpload/>,exams:<Exams/>,monitoring:<Monitoring/>,subscriptions:<Subscriptions/>,payments:<Payments/>,results:<Results/>,leaderboard:<Leaderboard/>,certificates:<Certificates/>,sms:<Sms/>,reports:<Reports/>,users:<UsersPage/>,settings:<SettingsPage/>,support:<Support/>,audit:<Audit/>
}
function Guard({permission,children}){const {can}=useAuth();return can(permission)?children:<Panel><Empty title="Access restricted" message="Your administrator account does not have permission to use this module. Contact a super administrator."/></Panel>}
function NoAccess(){return <Panel><Empty title="No module permissions" message="Contact a super administrator to assign your account access."/></Panel>}
export default function App(){const {user,loading,can}=useAuth();if(loading)return <div className="flex min-h-screen items-center justify-center"><Loading label="Opening administration…"/></div>
 if(!user)return <Routes><Route path="/login" element={<Login/>}/><Route path="*" element={<Navigate to="/login" replace/>}/></Routes>
 const first=flatNav.find(x=>can(x[2]))?.[0]||'/no-access'
 return <Routes><Route element={<Layout/>}><Route index element={<Navigate to={first} replace/>}/>{flatNav.map(([path,label,permission])=><Route key={path} path={path} element={<Guard permission={permission}>{pages[path.slice(1)]}</Guard>}/>)}<Route path="/no-access" element={<NoAccess/>}/><Route path="*" element={<Navigate to={first} replace/>}/></Route></Routes>
}
