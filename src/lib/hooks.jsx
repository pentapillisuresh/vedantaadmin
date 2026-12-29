import {useEffect,useState,useCallback,useMemo,useRef} from 'react'
import {api,allRows,queryString} from './api'
export function useData(loader,key,enabled=true){
 const [data,setData]=useState(null),[loading,setLoading]=useState(enabled),[error,setError]=useState(null),[version,setVersion]=useState(0)
 const latest=useRef(loader);latest.current=loader
 const refresh=useCallback(()=>setVersion(v=>v+1),[])
 useEffect(()=>{if(!enabled){setLoading(false);setData(null);setError(null);return}
  const c=new AbortController();let alive=true;setLoading(true);setError(null)
  latest.current(c.signal).then(d=>{if(alive){setData(d);setLoading(false)}}).catch(e=>{if(alive&&e.name!=='AbortError'){setError(e);setLoading(false)}})
  return ()=>{alive=false;c.abort()}
 },[key,version,enabled])
 return {data,loading,error,refresh}
}
export function useList(path,params={},enabled=true){
 const key=path+queryString(params)
 return useData(signal=>api.get(path,params,signal),key,enabled)
}
export function useLookup(path,params={},enabled=true){
 return useData(signal=>allRows(path,params,signal),path+queryString(params),enabled)
}
export function useDebounce(value,ms=300){const [out,setOut]=useState(value);useEffect(()=>{const t=setTimeout(()=>setOut(value),ms);return()=>clearTimeout(t)},[value,ms]);return out}
export function usePaging(initial={}){const [filters,setFilters]=useState(initial),[page,setPage]=useState(1),[limit,setLimit]=useState(25),[search,setSearch]=useState('')
 const debounced=useDebounce(search)
 const update=(k,v)=>{setPage(1);setFilters(f=>({...f,[k]:v}))}
 const reset=()=>{setSearch('');setPage(1);setFilters(initial)}
 return {filters,update,reset,page,setPage,limit,setLimit:n=>{setLimit(n);setPage(1)},search,setSearch:v=>{setSearch(v);setPage(1)},params:{...filters,page,limit,search:debounced}}
}
