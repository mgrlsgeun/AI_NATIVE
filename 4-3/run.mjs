import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const [topic,source]=process.argv.slice(2)
if(!topic) throw Error('node run.mjs "주제" [근거파일.md]')
const test=topic==='--test', sample=test||topic==='--sample'
const env=process.env
const names={instagram:'인스타그램',blog:'블로그',x:'X_트위터'}
const load=p=>read(p,'utf8').trim()
const title=sample?'Ring 홈캠과 영상 접근권한':topic
const folder=test && source ? source : sample?'결과물':'runs/'+Date.now()
const evidence=sample?load(folder+'/근거.md'):source?load(source):'가상 사례'
const file=k=>folder+'/'+names[k]+'.md'
async function post(path,body,notion=false){
 const form=body instanceof FormData
 const res=await fetch((notion?'https://api.notion.com/v1/':'https://api.openai.com/v1/')+path,{
 method:'POST',headers:{Authorization:'Bearer '+(notion?env.NOTION_TOKEN:env.OPENAI_API_KEY),
 ...(notion?{'Notion-Version':'2025-09-03'}:{}),...(form?{}:{'Content-Type':'application/json'})},
 body:form?body:JSON.stringify(body)})
 if(!res.ok)throw Error(path+' HTTP '+res.status)
 return res.json()
}
if(!test)for(const k of ['NOTION_TOKEN','NOTION_PAGE_ID',...sample?[]:['OPENAI_API_KEY']])if(!env[k])throw Error(k+' 설정 필요')
const keys=Object.keys(names)
const data=sample?Object.fromEntries(keys.map(k=>[k,load(file(k))])):JSON.parse((await post('chat/completions',{
 model:'gpt-4.1-mini',response_format:{type:'json_object'},messages:[
 {role:'system',content:load('프롬프트템플릿.md').split('## 최종')[1]},
 {role:'user',content:JSON.stringify({topic,evidence})}]
})).choices[0].message.content)
const tags=new Set(data.instagram.match(/#[가-힣A-Za-z0-9_]+/g))
const count=data.blog.replace(/^#.*$/gm,'').replace(/\s/g,'').length
console.log('태그',tags.size,'블로그 공백 제외',count,'X',data.x.length)
if(tags.size!==10||data.instagram.length>350||count<500||(data.blog.match(/^## /gm)||[]).length<3||!data.blog.includes('ISMS-P')||!data.x.trim()||data.x.length>140||/https?:/.test(data.x))throw Error('형식 검사 실패')
const png=folder+'/대표이미지.png'
if(!sample){
 mkdirSync(folder,{recursive:true})
 for(const k of keys)write(file(k),data[k])
 write(folder+'/근거.md',evidence)
 const result=await post('images/generations',{model:'gpt-image-1.5',prompt:data.visual,size:'1024x1024',quality:'medium'})
 write(png,Buffer.from(result.data[0].b64_json,'base64'))
}
const bytes=read(png)
if(bytes.toString('ascii',1,4)!=='PNG')throw Error('PNG 오류')
const rich=content=>[{type:'text',text:{content}}]
const blocks=[]
function add(s,type='paragraph'){
 for(let i=0;i<s.length;i+=1800)blocks.push({object:'block',type,[type]:{rich_text:rich(s.slice(i,i+1800))}})
}
add('프로젝트 개요','heading_2')
add('보안의 빈틈은 보안 사고를 ISMS-P 관점에서 읽고 직장인과 보안 실무자가 실천할 점검 질문으로 바꿉니다.')
add('작업 과정','heading_2')
add('주제와 근거 정리 → 채널별 원고 작성 → 분량과 태그 검사 → 대표 이미지와 원고 통합 → 출처 검토 대기')
for(const k of keys){
 add(names[k],'heading_2')
 for(const line of data[k].split(/\r?\n/))if(line)add(line.replace(/^#+ /,''),/^#+ /.test(line)?'heading_3':'paragraph')
}
add('근거 및 검토 메모','heading_2')
add(evidence)
if(blocks.length>=100)throw Error('근거를 요약해 주세요')
if(test){console.log('오프라인 검사 통과',blocks.length,'개 블록',bytes.length,'bytes');process.exit(0)}
const notion=(p,b)=>post(p,b,true)
const upload=await notion('file_uploads',{mode:'single_part',filename:'cover.png',content_type:'image/png'})
const form=new FormData()
form.append('file',new Blob([bytes],{type:'image/png'}),'cover.png')
const result=await notion('file_uploads/'+upload.id+'/send',form)
if(result.status!=='uploaded')throw Error('업로드 미완료')
blocks.splice(4,0,{object:'block',type:'image',image:{type:'file_upload',file_upload:{id:upload.id}}})
const page=await notion('pages',{parent:{page_id:env.NOTION_PAGE_ID},properties:{title:{title:rich('보안의 빈틈 | '+title)}},children:blocks})
console.log(page.url)
