// Browser UI contract test only. Test responses are intercepted, never used by the production app.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})
const page=await browser.newPage({viewport:{width:1440,height:900}})
page.setDefaultTimeout(12000)
const errors=[],unknown=[],mutations=[]
page.on('pageerror',e=>errors.push(e.message))
const stamp='2026-12-18T08:30:00.000Z',future='2027-01-20T18:29:00.000Z',past='2026-12-19T18:29:00.000Z'
let classes=Array.from({length:7},(_,i)=>({id:i+1,name:i<5?'Class '+(i+6):'Intermediate '+(i-4)+' Year',sort_order:i+1,active:1,created_at:stamp}))
const stages=Array.from({length:4},(_,i)=>({id:i+1,name:'Stage '+(i+1),sort_order:i+1,active:1}))
const subjects=['English','Telugu','Hindi','Mathematics','Science','Social Studies'].map((name,i)=>({id:i+1,name,class_id:1,active:1}))
const topics=[{id:1,name:'Grammar',subject_id:1,active:1}]
const question={id:1,class_id:1,subject_id:1,stage_id:1,topic_id:1,question:'Choose the correct plural form of “child”.',options:['Childs','Children','Childes','Childrens'],correct_option:'B',explanation:'Children is the irregular plural form of child.',difficulty:'Easy',active:1}
const student={id:1,name:'Sample Student',student_code:'EXM-TEST',mobile:'9876543210',class_id:1,class_name:'Class 6',relation_type:'Father',relation_mobile:'9876543211',institute_name:'Sample Academy',active:1,created_at:stamp,verified_at:stamp}
const exam={id:1,class_id:1,stage_id:1,title:'Class 6 · Stage 1 Talent Test',fee_paise:29900,subscription_opens:stamp,subscription_closes:future,exam_opens:past,exam_closes:future,total_questions:30,duration_seconds:900,question_seconds:30,marks_per_question:1,negative_marks:0,pass_percentage:40,violation_limit:0,prerequisite:'none',status:'active',published_at:null,distribution:subjects.map(x=>({subject_id:x.id,question_count:5}))}
const oldExam={...exam,id:2,stage_id:2,title:'Class 6 · Stage 2 Talent Test',exam_closes:past,subscription_closes:past,published_at:stamp}
const payment={id:1,student_id:1,exam_id:1,receipt_code:'RCPT-TEST-0001',provider:'demo',amount_paise:29900,status:'paid',created_at:stamp,paid_at:stamp,provider_order_id:'order_TEST',provider_payment_id:'pay_TEST'}
const sub={id:1,student_id:1,exam_id:1,payment_id:1,status:'active',created_at:stamp}
const attempt={id:1,student_id:1,exam_id:1,state:'in_progress',current_position:3,started_at:stamp,deadline_at:future,violation_count:0}
const result={id:1,attempt_id:1,student_id:1,exam_id:2,correct_count:24,wrong_count:4,skipped_count:2,score:24,max_score:30,percentage:80,passed:1,elapsed_seconds:750,ranking:1,published_at:stamp,subject_breakdown:[{subject_id:1,subject_name:'English',total:5,correct:4,wrong:1,skipped:0,score:4}],review:[{position:0,subject_name:'English',question:question.question,options:question.options,correct_index:1,selected_index:1,explanation:question.explanation}]}
const rule={id:1,exam_id:2,title:'Merit Certificate',max_rank:10,requires_pass:1,certificate:1,reward_description:'Merit award'}
const award={id:1,result_id:1,rule_id:1,certificate_code:'CERT-TEST',title:'Merit Certificate',reward_description:'Merit award',issued_at:stamp}
const log={id:1,event:'payment_success',mobile:student.mobile,message:'Sample test notification',status:'queued',attempts:0,created_at:stamp}
const template={event:'payment_success',template:'Dear {name}, your payment is successful.',enabled:1}
const admin={id:1,name:'ExamMate Administrator',email:'admin@example.com',role:'superadmin',permissions:[],active:1,created_at:stamp}
const ticket={id:1,student_id:1,subject:'Exam schedule',message:'Please confirm my exam dates.',status:'open',response:null,created_at:stamp}
const report={by_class:classes.map((c,i)=>({id:c.id,name:c.name,students:[245,214,190,171,147,105,83][i]||0})),by_exam:[{id:1,title:exam.title,class_name:'Class 6',stage_name:'Stage 1',revenue_paise:7654400,paid:256,attempts:210,completed:198,avg_percentage:78,passed:163}],monthly_revenue:[{month:'2026-08',payments:59,revenue_paise:1764100},{month:'2026-09',payments:132,revenue_paise:3946800},{month:'2026-10',payments:111,revenue_paise:3318900},{month:'2026-11',payments:182,revenue_paise:5441800},{month:'2026-12',payments:245,revenue_paise:7325500}]}
function paged(rows,url){const pg=Number(url.searchParams.get('page')||1),lim=Number(url.searchParams.get('limit')||25);let data=rows;for(const k of ['class_id','subject_id','stage_id','exam_id','student_id','status','state','active'])if(url.searchParams.has(k)){const v=url.searchParams.get(k);data=data.filter(r=>String(k==='active'?!!r[k]:r[k])===v)}return {items:data.slice((pg-1)*lim,pg*lim),total:data.length,page:pg,limit:lim}}
await page.route('**/api/v1/**',async route=>{
 const req=route.request(),url=new URL(req.url()),path=url.pathname.replace('/api/v1',''),method=req.method();let body=null;try{body=req.postDataJSON()}catch{}
 const headers={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST,PATCH,DELETE,OPTIONS','access-control-expose-headers':'content-disposition'}
 const send=(data,status=200)=>route.fulfill({status,headers,contentType:'application/json',body:JSON.stringify({success:true,data})})
 if(method==='OPTIONS')return route.fulfill({status:204,headers})
 if(path==='/auth/admin/login')return send({token:'browser-test-token',admin})
 if(path==='/admin/me')return send(admin)
 if(path==='/auth/admin/logout')return send({logged_out:true})
 if(method!=='GET'){
  mutations.push({method,path,body})
  if(path==='/admin/classes'&&method==='POST'){const r={...body,id:99,created_at:stamp};classes.push(r);return send(r,201)}
  if(path==='/admin/questions/import')return send({mode:req.postData()?.includes('\r\n\r\ntrue\r\n')?'committed':'preview',total:2,valid:1,inserted:1,invalid:1,duplicates:0,sample:[{row:2,data:question}],errors:[{row:3,message:'Missing explanation'}],duplicate_rows:[]})
  if(path==='/admin/exams'&&method==='POST')return send({...body,id:8},201)
  if(path==='/admin/questions'&&method==='POST')return send({...body,id:5},201)
  if(path.startsWith('/admin/'))return send({id:1,results_published:1})
 }
 const p={
  '/admin/dashboard':{counts:{students:1255,revenue_paise:15742100,active_exams:4,questions:28840,live_attempts:18,completed_attempts:852,pending_results:120,certificates:710},by_stage:stages.map((x,i)=>({...x,subscriptions:[1102,847,579,312][i]}))},
  '/admin/reports':report,'/admin/classes':paged(classes,url),'/public/classes':classes,'/admin/stages':paged(stages,url),'/public/stages':stages,'/admin/subjects':paged(subjects,url),'/admin/topics':paged(topics,url),'/admin/students':paged([student],url),'/admin/students/1':{student,subscriptions:[sub],attempts:[attempt]},'/admin/questions':paged([question],url),'/admin/exams':paged([exam,oldExam],url),'/admin/exams/1':exam,'/admin/exams/2':oldExam,'/admin/monitoring':paged([attempt],url),'/admin/monitoring/1':{attempt,progress:Array.from({length:30},(_,i)=>({position:i,visited:i<4?1:0,expired:0,locked_at:i<3?stamp:null,remaining_ms:30000})),violations:[]},
  '/admin/payments':paged([payment],url),'/admin/subscriptions':paged([sub],url),'/admin/results':paged([result],url),'/admin/results/1':result,'/admin/leaderboard/2':[{ranking:1,display_name:'Sample S.',score:24,max_score:30,percentage:80,elapsed_seconds:750}],'/admin/reward-rules':paged([rule],url),'/admin/awards':paged([award],url),'/admin/sms/logs':paged([log],url),'/admin/sms/templates':[template],'/admin/users':paged([admin],url),'/admin/permissions':['dashboard','students','classes','subjects','topics','stages','questions','exams','monitoring','subscriptions','payments','results','leaderboard','certificates','sms','reports','admins','settings','support','audit'],'/admin/settings':{items:[{setting_key:'platform_name',value:'ExamMate'},{setting_key:'notify_guardian',value:false}],integration_status:{otp_mode:'demo',payment_mode:'demo',sms_configured:false}},'/admin/support':paged([ticket],url),'/admin/audit':paged([{id:1,admin_id:1,action:'create',entity:'classes',entity_id:'1',created_at:stamp}],url)
 }
 if(Object.hasOwn(p,path))return send(p[path])
 unknown.push(method+' '+path);return route.fulfill({status:404,headers,contentType:'application/json',body:JSON.stringify({success:false,error:{message:'Unknown fixture endpoint'}})})
})
try{
 const base=process.env.TEST_APP_URL||'http://127.0.0.1:5173'
 await page.goto(base);await page.getByRole('heading',{name:'Sign in to ExamMate'}).waitFor()
 await page.getByLabel('Email address').fill('admin@example.com')
 await page.getByLabel('Password',{exact:false}).first().fill('TestOnlyPassword123!')
 await page.getByRole('button',{name:'Sign in',exact:true}).click()
 await page.getByRole('heading',{name:'Dashboard',exact:true}).waitFor()
 await page.getByText('1,255',{exact:true}).waitFor()
 mkdirSync('test-results',{recursive:true});await page.screenshot({path:'test-results/dashboard.png',fullPage:true})
 const menus=[['students','Student Management'],['classes','Class Management'],['subjects','Subject Management'],['topics','Topic Management'],['stages','Stage Management'],['questions','Question Bank'],['excel-upload','Excel Upload'],['exams','Exam Configuration'],['monitoring','Exam Monitoring'],['subscriptions','Subscription Management'],['payments','Payment Management'],['results','Result Management'],['leaderboard','Leaderboard'],['certificates','Certificate Management'],['sms','SMS Notifications'],['reports','Reports and Analytics'],['users','Admin Users and Permissions'],['settings','System Settings'],['support','Help and Support'],['audit','Audit Logs']]
 for(const [path,title] of menus){await page.goto(base+'/'+path);await page.getByRole('heading',{name:title,exact:true}).waitFor();await page.waitForTimeout(60)}
 await page.goto(base+'/classes');await page.getByRole('heading',{name:'Class Management',exact:true}).waitFor();await page.getByRole('button',{name:'Add class',exact:true}).click();await page.getByLabel('Name',{exact:false}).fill('Test Intermediate MPC');await page.getByRole('button',{name:'Create class'}).click();await page.getByText('Class saved successfully.').waitFor();assert(mutations.some(x=>x.path==='/admin/classes'&&x.body.name==='Test Intermediate MPC'))
 await page.goto(base+'/questions');await page.getByText(question.question,{exact:true}).waitFor();await page.getByRole('button',{name:'Review question 1'}).click();await page.getByText('Correct answer',{exact:true}).waitFor();await page.getByRole('button',{name:'Close dialog'}).click();await page.screenshot({path:'test-results/question-bank.png',fullPage:true})
 await page.goto(base+'/excel-upload');await page.getByRole('heading',{name:'Excel Upload',exact:true}).waitFor();await page.getByLabel('Class',{exact:true}).selectOption('1');await page.getByLabel('Subject',{exact:true}).selectOption('1');await page.getByLabel('Stage',{exact:true}).selectOption('1');await page.getByLabel('Select question spreadsheet').setInputFiles({name:'questions.csv',mimeType:'text/csv',buffer:Buffer.from('Question,Option A,Option B,Option C,Option D,Correct Option,Answer Explanation\nQ,A,B,C,D,A,Explanation')});await page.getByRole('button',{name:'Validate & preview'}).click();await page.getByRole('heading',{name:'Validation results'}).waitFor();await page.getByText('Missing explanation',{exact:true}).waitFor();
 await page.goto(base+'/exams');await page.getByRole('button',{name:'Configure examination'}).click();await page.getByLabel('Class',{exact:true}).selectOption('1');await page.getByRole('button',{name:'Distribute evenly'}).click();await page.getByText('30/30',{exact:true}).waitFor();await page.screenshot({path:'test-results/exam-editor.png'});await page.getByRole('button',{name:'Close dialog'}).click()
 await page.goto(base+'/results');await page.getByRole('button',{name:'View result 1'}).click();await page.getByText('Question-by-question review').waitFor();await page.getByRole('button',{name:'Close dialog'}).click()
 await page.goto(base+'/settings');await page.getByText('Integration status',{exact:true}).waitFor();await page.getByText('Not Configured',{exact:true}).waitFor()
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/dashboard');await page.getByRole('heading',{name:'Dashboard',exact:true}).waitFor();await page.getByText('1,255',{exact:true}).waitFor();await page.screenshot({path:'test-results/dashboard-mobile.png',fullPage:true});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Mobile viewport overflow')
 await page.getByRole('button',{name:'Open navigation'}).click();await page.getByRole('link',{name:'Student Management',exact:true}).click();await page.getByRole('heading',{name:'Student Management',exact:true}).waitFor()
 assert.deepEqual(errors,[]);assert.deepEqual(unknown,[]);console.log('PASS: login, 20 admin pages, class creation, question review, Excel preview, exam quota, result review, integration settings, responsive navigation. Real SQL/provider not exercised.')
}finally{await browser.close()}
