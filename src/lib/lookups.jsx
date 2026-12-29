import {useAuth} from './auth'
import {useLookup} from './hooks'
export function useCatalogs(){const {can}=useAuth()
 const classes=useLookup(can('classes')?'/admin/classes':'/public/classes')
 const stages=useLookup(can('stages')?'/admin/stages':'/public/stages')
 const subjects=useLookup('/admin/subjects')
 const topics=useLookup('/admin/topics')
 return {classes,stages,subjects,topics}
}
export function useExams(){return useLookup('/admin/exams')}
