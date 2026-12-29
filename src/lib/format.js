export const number=n=>n===null||n===undefined?'—':new Intl.NumberFormat('en-IN',{maximumFractionDigits:2}).format(Number(n))
export const money=p=>p===null||p===undefined?'—':new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2,minimumFractionDigits:0}).format(Number(p)/100)
export const percent=n=>n===null||n===undefined?'—':number(n)+'%'
export const date=(d,withTime=false)=>!d?'—':new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',...(withTime?{timeStyle:'short'}:{}),timeZone:'Asia/Kolkata'}).format(new Date(d))
export const dateTime=d=>date(d,true)
export const titleCase=x=>String(x??'').replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())
export const initial=x=>String(x||'Admin').trim().split(/\s+/).slice(0,2).map(w=>w[0]?.toUpperCase()).join('')
export const idLabel=(type,id)=>id===null||id===undefined?'—':type+' #'+id
export const asArray=v=>Array.isArray(v)?v:typeof v==='string'?(()=>{try{const a=JSON.parse(v);return Array.isArray(a)?a:[]}catch{return []}})():[]
export const flag=v=>v===true||v===1||v==='1'
export const duration=s=>s===null||s===undefined?'—':Math.floor(Number(s)/60)+'m '+Math.floor(Number(s)%60)+'s'
export function toIstInput(d){if(!d)return '';const time=new Date(d).getTime();return Number.isNaN(time)?'':new Date(time+330*60000).toISOString().slice(0,16)}
export function fromIstInput(s){if(!s)throw Error('Enter all examination dates.');return new Date(s+':00+05:30').toISOString()}
export const keyName=(rows,id,prefix='ID')=>rows?.find(x=>String(x.id)===String(id))?.name||idLabel(prefix,id)
export function examName(rows,id){return rows?.find(x=>String(x.id)===String(id))?.title||idLabel('Exam',id)}
