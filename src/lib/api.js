export const API_BASE=(import.meta.env.VITE_API_BASE_URL||'http://localhost:5000/api/v1').replace(/\/$/,'')
const SESSION_KEY='exammate.admin.session'
export const getToken=()=>{try{return sessionStorage.getItem(SESSION_KEY)||''}catch{return ''}}
export const setToken=token=>{try{if(token)sessionStorage.setItem(SESSION_KEY,token);else sessionStorage.removeItem(SESSION_KEY)}catch{}}
export class ApiError extends Error{constructor(message,status=0,details=[]){super(message);this.name='ApiError';this.status=status;this.details=details}}
export const queryString=(values={})=>{const p=new URLSearchParams();Object.entries(values).forEach(([k,v])=>{if(v!==null&&v!==undefined&&v!=='')p.set(k,String(v))});const s=p.toString();return s?'?'+s:''}
async function fetchApi(path,{method='GET',body,signal,auth=true,blob=false}={}){
 const token=auth?getToken():''
 const headers={Accept:blob?'*/*':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(body&&!(body instanceof FormData)?{'Content-Type':'application/json'}:{})}
 let response
 try{response=await fetch(API_BASE+path,{method,headers,body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body),signal})}
 catch(e){if(e.name==='AbortError')throw e;throw new ApiError('Cannot connect to the ExamMate API. Confirm the backend is running and the API URL is correct.')}
 if(response.ok&&blob)return {blob:await response.blob(),disposition:response.headers.get('Content-Disposition')}
 const payload=await response.json().catch(()=>null)
 if(!response.ok||payload?.success===false){
  if(response.status===401&&auth){setToken('');window.dispatchEvent(new Event('exammate:expired'))}
  const details=payload?.error?.details
  const extra=Array.isArray(details)&&details.length?details.map(x=>[x.field,x.message].filter(Boolean).join(': ')).join('; '):''
  throw new ApiError([payload?.error?.message||('Request failed ('+response.status+')'),extra].filter(Boolean).join(' — '),response.status,details)
 }
 return payload?.data
}
export const api={
 get:(path,params,signal)=>fetchApi(path+queryString(params),{signal}),
 post:(path,body,opts)=>fetchApi(path,{method:'POST',body,...opts}),
 patch:(path,body)=>fetchApi(path,{method:'PATCH',body}),
 delete:path=>fetchApi(path,{method:'DELETE'}),
 download:async(path,params,name)=>{const r=await fetchApi(path+queryString(params),{blob:true});const filename=name||r.disposition?.match(/filename="?([^";]+)"?/)?.[1]||'download';const url=URL.createObjectURL(r.blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
}
export async function allRows(path,params={},signal){
 const first=await api.get(path,{...params,page:1,limit:100},signal)
 if(Array.isArray(first))return first
 const rows=[...(first?.items||[])]
 for(let p=2;p<=Math.ceil(Number(first?.total||0)/100);p++){const next=await api.get(path,{...params,page:p,limit:100},signal);rows.push(...(next?.items||[]))}
 return rows
}
