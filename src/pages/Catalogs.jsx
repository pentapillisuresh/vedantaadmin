import {useState} from 'react'
import {Pencil,Plus} from 'lucide-react'
import {api} from '../lib/api'
import {useList,usePaging,useLookup} from '../lib/hooks'
import {useAuth} from '../lib/auth'
import {useToast} from '../lib/toast'
import {flag,keyName,number,date} from '../lib/format'
import {Badge,Button,Field,FormDialog,Input,LookupSelect,PageHeader,Panel,PagedTable,Toolbar,Toggle,IconButton,Notice} from '../components/ui'
const definitions={
 classes:{title:'Class Management',singular:'class',description:'Configure the classes available in student registration.',ordered:true},
 subjects:{title:'Subject Management',singular:'subject',description:'Maintain class-specific subjects for the question bank.',parent:'class_id'},
 topics:{title:'Topic Management',singular:'topic',description:'Organize questions by topics within each subject.',parent:'subject_id'},
 stages:{title:'Stage Management',singular:'stage',description:'Manage the four examination stages and their sequence.',ordered:true}
}
export default function Catalogs({kind}){
 const d=definitions[kind],{can}=useAuth(),notify=useToast(),pager=usePaging(d.parent?{[d.parent]:''}:{})
 const list=useList('/admin/'+kind,pager.params),classes=useLookup(can('classes')?'/admin/classes':'/public/classes',{},kind==='subjects'||kind==='topics'),subjects=useLookup('/admin/subjects',{},kind==='topics')
 const parents=d.parent==='class_id'?classes:subjects
 const parentRows=(parents.data||[]).map(x=>d.parent==='subject_id'?{...x,name:x.name+' · '+keyName(classes.data,x.class_id,'Class')}:x)
 const [edit,setEdit]=useState(null)
 const columns=[{label:d.singular+' name',key:'name',render:r=><div className="flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-brand-100 bg-brand-50 text-xs font-bold text-brand-700">{r.name?.slice(0,2).toUpperCase()}</span><div><div className="font-semibold text-ink">{r.name}</div><div className="mt-1 text-[10px] text-slate-500">ID #{r.id}</div></div></div>},...(d.parent?[{label:d.parent==='class_id'?'Class':'Subject',key:d.parent,render:r=>keyName(parentRows,r[d.parent],d.parent==='class_id'?'Class':'Subject')}]:[]),...(d.ordered?[{label:'Order',key:'sort_order'}]:[]),{label:'Status',key:'active',render:r=><Badge value={flag(r.active)?'active':'inactive'}/>},...(kind==='classes'?[{label:'Created',key:'created_at',render:r=>date(r.created_at)}]:[]),{label:'Actions',key:'actions',render:r=><IconButton icon={Pencil} label={'Edit '+r.name} onClick={()=>setEdit(r)}/> }]
 return <><PageHeader title={d.title} description={d.description} actions={<Button icon={Plus} onClick={()=>setEdit({})} disabled={kind==='stages'&&Number(list.data?.total)>=4}>Add {d.singular}</Button>}/>{kind==='stages'&&<div className="mb-4"><Notice>ExamMate supports four stages. Change names, sequence and active status here; configure stage fees and dates under Exam Configuration.</Notice></div>}<Panel title={d.title.replace(' Management',' Directory')} subtitle={number(list.data?.total||0)+' records'}><Toolbar search={'Search '+d.singular+' names'} pager={pager} refresh={list.refresh}>{d.parent&&<LookupSelect className="filter-select" aria-label={'Filter by '+d.parent} all label={d.parent==='class_id'?'classes':'subjects'} rows={parentRows} error={parents.error} value={pager.filters[d.parent]} onChange={v=>pager.update(d.parent,v)}/>}</Toolbar><PagedTable list={list} pager={pager} columns={columns} empty={'No '+d.singular+' records'}/></Panel>{edit&&<CatalogForm key={edit.id||'new'} kind={kind} item={edit} parentRows={parentRows} parentError={parents.error} onClose={()=>setEdit(null)} onDone={()=>{list.refresh();notify(d.singular[0].toUpperCase()+d.singular.slice(1)+' saved successfully.')}}/>}</>
}
function CatalogForm({kind,item,parentRows,parentError,onClose,onDone}){const d=definitions[kind];const [form,setForm]=useState({name:item.name||'',sort_order:item.sort_order??(kind==='stages'?1:0),active:item.id?flag(item.active):true,[d.parent||'unused']:item[d.parent]||''})
 const change=(k,v)=>setForm(f=>({...f,[k]:v}))
 async function save(){const body={name:form.name.trim(),active:form.active,...(d.ordered?{sort_order:Number(form.sort_order)}:{}),...(d.parent?{[d.parent]:Number(form[d.parent])}:{})};if(item.id)await api.patch('/admin/'+kind+'/'+item.id,body);else await api.post('/admin/'+kind,body);onDone()}
 return <FormDialog title={(item.id?'Edit ':'Add ')+d.singular} onClose={onClose} onSave={save} saveLabel={item.id?'Save changes':'Create '+d.singular}>{d.parent&&<Field label={d.parent==='class_id'?'Class':'Subject'} required><LookupSelect required rows={parentRows} error={parentError} label={d.parent==='class_id'?'class':'subject'} value={form[d.parent]} onChange={v=>change(d.parent,v)}/></Field>}<Field label="Name" required><Input required maxLength={kind==='topics'?150:100} value={form.name} onChange={e=>change('name',e.target.value)} placeholder={'Enter '+d.singular+' name'}/></Field>{d.ordered&&<Field label="Display order" required><Input type="number" min={kind==='stages'?1:0} max={kind==='stages'?4:9999} step={1} required value={form.sort_order} onChange={e=>change('sort_order',e.target.value)}/></Field>}<Toggle checked={form.active} onChange={v=>change('active',v)} label="Active" description={kind==='classes'?'Show in student registration dropdown.':'Available for new examination configurations.'}/></FormDialog>
}
