import {createContext,useContext,useState,useCallback,useEffect} from 'react'
import {CheckCircle2,AlertCircle,X} from 'lucide-react'
const C=createContext(null)
export function ToastProvider({children}){
 const [items,setItems]=useState([])
 const dismiss=useCallback(id=>setItems(v=>v.filter(x=>x.id!==id)),[])
 const notify=useCallback((message,kind='success')=>setItems(v=>[...v.slice(-3),{id:crypto.randomUUID?.()||String(Math.random()),message,kind}]),[])
 return <C.Provider value={notify}>{children}<div className="fixed right-4 bottom-4 z-[100] flex max-w-[min(420px,calc(100vw-32px))] flex-col gap-2" aria-live="polite">{items.map(x=><Toast key={x.id} item={x} dismiss={dismiss}/>)}</div></C.Provider>
}
function Toast({item,dismiss}){useEffect(()=>{const t=setTimeout(()=>dismiss(item.id),6500);return()=>clearTimeout(t)},[item.id,dismiss]);const Icon=item.kind==='error'?AlertCircle:CheckCircle2;return <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xl"><Icon className={'mt-0.5 h-5 w-5 shrink-0 '+(item.kind==='error'?'text-red-600':'text-emerald-600')}/><div className="flex-1 text-sm font-medium leading-6">{item.message}</div><button aria-label="Dismiss notification" onClick={()=>dismiss(item.id)} className="text-slate-400 hover:text-ink"><X size={17}/></button></div>}
export const useToast=()=>useContext(C)
