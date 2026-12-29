import {createContext,useContext,useEffect,useState} from 'react'
import {api,getToken,setToken} from './api'
import {asArray} from './format'
const AuthContext=createContext(null)
export function AuthProvider({children}){
 const [user,setUser]=useState(null),[loading,setLoading]=useState(Boolean(getToken()))
 useEffect(()=>{let alive=true;const controller=new AbortController();const expired=()=>{setUser(null);setLoading(false)}
 window.addEventListener('exammate:expired',expired)
 if(getToken())api.get('/admin/me',{},controller.signal).then(u=>{if(alive)setUser(u)}).catch(()=>{if(alive){setToken('');setUser(null)}}).finally(()=>{if(alive)setLoading(false)})
 return()=>{alive=false;controller.abort();window.removeEventListener('exammate:expired',expired)}
 },[])
 async function login(email,password){const r=await api.post('/auth/admin/login',{email,password},{auth:false});setToken(r.token);setUser(r.admin)}
 async function logout(){try{await api.post('/auth/admin/logout',{})}finally{setToken('');setUser(null)}}
 const can=permission=>Boolean(user&&(user.role==='superadmin'||asArray(user.permissions).includes(permission)))
 return <AuthContext.Provider value={{user,loading,login,logout,can}}>{children}</AuthContext.Provider>
}
export const useAuth=()=>useContext(AuthContext)
