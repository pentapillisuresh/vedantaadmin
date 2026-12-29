import {Field,LookupSelect} from './ui'
import {flag,keyName} from '../lib/format'
export function ScopeFields({catalog,values,change,filter=false,includeTopic=false,required=false,activeOnly=false}){
 const rows=x=>(x.data||[]).filter(r=>!activeOnly||r.active===undefined||flag(r.active))
 const subjects=rows(catalog.subjects).filter(r=>!values.class_id||String(r.class_id)===String(values.class_id)).map(x=>({...x,name:!values.class_id?x.name+' · '+keyName(catalog.classes.data,x.class_id,'Class'):x.name}))
 const topics=rows(catalog.topics).filter(r=>!values.subject_id||String(r.subject_id)===String(values.subject_id))
 const items=[['class_id','Class','classes',rows(catalog.classes),catalog.classes.error],['subject_id','Subject','subjects',subjects,catalog.subjects.error],['stage_id','Stage','stages',rows(catalog.stages),catalog.stages.error],...(includeTopic?[['topic_id','Topic','topics',topics,catalog.topics.error]]:[])]
 return <>{items.map(([key,label,plural,records,error])=>{
  const select=<LookupSelect className={filter?'filter-select':''} aria-label={label} all={filter} label={filter?plural:label.toLowerCase()} required={required&&key!=='topic_id'} rows={records} error={error} value={values[key]} onChange={v=>change(key,v)}/>
  return filter?<div key={key} className="min-w-[130px]">{select}</div>:<Field key={key} label={label+(key==='topic_id'?' (optional)':'')} required={required&&key!=='topic_id'}>{select}</Field>
 })}</>
}
