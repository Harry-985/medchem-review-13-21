'use strict';
const el=id=>document.getElementById(id),root=el('main'),dock=el('dock'),panel=el('panel'),zoom=el('zoom')
const icons={home:'M3 10 12 3l9 7v10H3z M9 20v-7h6v7',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',note:'M6 3h12a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M8 3v18M12 8h4M12 12h3',quiz:'M5 4h14v17H5zM9 4V2h6v2M8 10l2 2 5-5 M9 16h6',chem:'M2.5 6.5 12 1l9.5 5.5v11L12 23l-9.5-5.5z M6 8.5 12 5m0 14-6-3.5m12 0v-7',review:'M4 6h6M4 6v-5 M4 6a9 9 0 1 1-1 10M12 7v5l4 2',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',next:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',arrow:'M4 12h16m-7-7 7 7-7 7',close:'M5 5l14 14M19 5 5 19',zoom:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',star:'m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 18l-6.2 3.1L7 14.2 2 9.3l6.9-1Z',user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 1 1 16 0',filter:'M3 6h7m4 0h7M3 17h11m4 0h3M10 3v6m6 5v6',flash:'M14 2 4 14h7l-1 8 10-12h-7Z'}
const ico=(k,s=20)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
const art=`<svg class="art" viewBox="0 0 320 265" fill="none" aria-hidden="true"><g transform="rotate(-18 180 130)" stroke="#bbd6ff" stroke-width="2.4" stroke-linecap="round"><path d="M50 138l43-25 44 25v50l-44 25-43-25z M60 144l33-19M60 182l33 19m34-58v40m10-45 43-25V64l43-25 43 25v49l-43 25-43-25 M190 70l33-19m33 19v37m-67 1 34 19M266 64l42-24M93 113V65L52 41m171 97v51l44 25M50 188 9 212" opacity=".65"/><g fill="#6493ff"><circle cx="50" cy="188" r="6"/><circle cx="223" cy="189" r="5"/><circle cx="180" cy="113" r="7"/><circle cx="93" cy="113" r="5"/></g><g fill="#95ffe0" stroke="none"><circle cx="93" cy="65" r="9"/><circle cx="266" cy="64" r="10"/><circle cx="267" cy="214" r="8"/></g></g></svg>`
el('searchMark').innerHTML=ico('search');el('userMark').innerHTML=ico('user')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(act,text,cls='link',more='')=>`<button class="${cls}" data-do="${act}" ${more}>${text}</button>`
const KEY='medchem-13-21-v1',lookup=Object.fromEntries(ALL.map(x=>[x.id,x])),pages=ALL.filter(x=>x.k==='p'),exams=ALL.filter(x=>x.k!=='p'),keys=Object.keys(CH)
const kinds={sprint:'每章十问',p:'逐页复习',q:'考点单选',c:'结构识别',hot:'重点背诵',mix:'随机十题',wrong:'错题重练',retry:'再看',star:'收藏',notes:'笔记',due:'到期复习',test:'闭卷回忆'}
const init=()=>({v:1,records:{},last:'13-1',hide:false,done:0})
let db=init(),tab='home',mode='',queue=[],pos=0,opened=false,picked=-1,shown=false,draft='',order=[],chapter='',timer,sc=1,answerLog={},current=null,originTab='home',queryCh='',queryK='all',queryText='',storageError=false
try{const raw=JSON.parse(localStorage.getItem(KEY));if(raw?.v===1&&raw.records)db=raw}catch{storageError=true}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch{storageError=true;toast('浏览器无法保存，请导出进度备份')}}
function toast(s){clearTimeout(timer);el('toast').textContent=s;el('toast').className='on';timer=setTimeout(()=>el('toast').className='',2300)}
const rec=x=>db.records[x.id]||{},track=x=>db.records[x.id]??={},sum=(list,f)=>list.filter(f).length
const known=x=>rec(x).status==='ok',miss=x=>rec(x).wrong,again=x=>rec(x).status==='again',due=x=>known(x)&&rec(x).due<=Date.now()
const byChap=(n,list=pages)=>list.filter(x=>!n||x.ch==n)
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const core=Object.entries({13:[14,20,24,34,42,49,54,69,73,94],14:[5,9,19,27,44,48,50,70,79,84],15:[20,23,27,30,36,40,48,53,65,67],16:[7,9,12,14,21,32,45,64,68,69],17:[7,14,18,22,28,37,64,68,74,76],18:[13,16,26,27,34,45,61,64,86,89],19:[12,16,18,32,33,37,42,53,68,75],20:[16,18,29,33,35,40,48,65,70,78],21:[13,22,28,40,44,56,59,60,67,88]}).flatMap(([n,ids])=>ids.map(i=>lookup[n+'-'+i]))
const path=x=>'slides/'+x.src+'.webp'
const loc=x=>`第 ${x.ch} 章 · P${x.p}`
const chip=(x,t='')=>`<span class="tag ${t}">${x}</span>`
const title=(s,tail='')=>`<div class="title"><h2>${s}</h2>${tail}</div>`
function footer(){
 dock.innerHTML='<div class="foot">'+[['home','home','复习'],['train','quiz','练习'],['errors','review','错题'],['mine','note','我的']].map(([id,k,t])=>btn(id,ico(k,22)+t,'nav '+(tab===id?'active':''))).join('')+'</div>'
}
const tile=(id,icon,label,detail,tone='')=>btn(id,`<span class="icon ${tone}">${ico(icon,22)}</span>${label}<small>${detail}</small>`,'tile')
function chapterCards(){
 return '<div class="chapters">'+keys.map(n=>{
  let list=byChap(n),count=sum(list,known)
  return btn('chap:'+n,`<div class="line"><b>${n}</b><strong class="grow">${CH[n].name}</strong>${ico('next',16)}</div><small>${CH[n].line}</small><div class="line"><progress value="${count}" max="${list.length}"></progress><small>${count} / ${list.length} 页</small></div>`,'chapter')
 }).join('')+'</div>'
}
function row(act,t,sub='',val=''){return btn(act,`<div class="grow">${t}${sub?'<small>'+sub+'</small>':''}</div>${val}${ico('next',16)}`,'row')}
function route(where){
 panel.close();tab=where;current=null;footer();window.scrollTo(0,0)
 const x=lookup[db.last]||pages[0],n=x.ch,master=sum(pages,known),bad=sum(exams,miss),redo=sum(pages,again),hot=sum(pages,x=>x.hot),dueN=sum(ALL,due),qN=sum(exams,x=>x.k==='q'),cN=exams.length-qN
 let html=''
 if(tab==='home'){
 const started=db.started||master
 html=`<section class="hero">${art}<div class="kicker"><i></i>药物化学　/　期末复习</div><h1>${started?'继续第 '+n+' 章':'从第 13 章开始'}</h1><p>${CH[n].name}</p><p>第 ${x.p} / ${byChap(n).length} 页 · ${esc(x.t)}</p>${btn('resume',(started?'继续复习':'开始复习')+ico('arrow',18),'start')}</section>
 <div class="stats">已掌握 <strong>${master} / ${pages.length} 页</strong><progress max="${pages.length}" value="${master}"></progress><strong>${Math.floor(100*master/pages.length)}%</strong></div>`
 if(dueN)html+='<div class="list mt">'+row('run:due','今天该复习的题','按上次自评安排回忆',dueN+' 道')+'</div>'
 html+=title('专项练习',btn('train','全部练习'+ico('next',14)))+`<div class="tiles">${tile('run:hot','flash','重点背诵',hot+' 页','amber')}${tile('run:c','chem','结构识别',cN+' 题','teal')}${tile('run:mix','quiz','随机十题','跨章自测')}</div>`
 html+='<div class="list mt">'+row('run:sprint:'+n,'第 '+n+' 章 · 十问速练','先口述，再对照原图和得分点')+'</div>'
 html+=title('章节目录',btn('find',ico('search',15)+' 搜索考点'))+chapterCards()
 }else if(tab==='train'){
 html=title('专项练习')+`<div class="hero">${art}<div class="kicker">10 QUESTIONS</div><h1>跨章小测</h1><p>结构辨认与单选混排，提交后看解析。</p>${btn('run:mix','开始十题'+ico('arrow',17),'start')}</div>`
 html+=title('按题型练')+'<div class="list">'+row('run:sprint','每章十问','每章先过 10 个核心问题，按页核对', '90 题')+row('run:c','结构识别','看局部结构，选药名，再核对原图',cN+' 题')+row('run:q','考点单选','比较构效关系、靶点与代谢',qN+' 题')+row('run:hot','重点背诵','优先复习构效、机制和易混点',hot+' 页')+row('run:test','闭卷回忆','先遮住课件，用得分点自评',pages.length+' 页')+'</div>'+title('按章节练')+chapterCards()
 }else if(tab==='errors'){
 html=title('错题与再看')+'<div class="list">'+row('run:wrong','错题重练','选择题答错自动收录，重答正确后移出',bad+' 题')+row('run:retry','标记为再看','按得分点自评后收录',redo+' 页')+row('run:due','到期复习','答对后按 1、3、7、14、30 天间隔安排',dueN+' 题')+'</div>'
 let list=ALL.filter(x=>miss(x)||again(x));html+=title('待巩固',`<small>${list.length} 项</small>`)+(list.length?'<div class="list">'+list.map(qrow).join('')+'</div>':'<div class="box empty">还没有错题。<br>'+btn('run:mix','做一组十题','soft mt')+'</div>')
 }else{
 const attempts=exams.reduce((a,x)=>a+(rec(x).tries||0),0),correct=exams.reduce((a,x)=>a+(rec(x).right||0),0)
 html=title('我的学习')+`<div class="box"><h2>${master} 页已掌握</h2><p class="hint mt">已答选择题 ${attempts} 次 · 正确 ${correct} 次 · 正确率 ${attempts?Math.round(100*correct/attempts)+'%':'—'}</p></div>`
 html+=title('学习记录')+'<div class="list">'+row('run:star','我的收藏','',sum(ALL,x=>rec(x).star)+' 项')+row('notes','我的笔记','',sum(ALL,x=>rec(x).note)+' 条')+row('toggle','逐页复习默认遮住原图','结构识别和单选始终先隐藏整页',db.hide?'开启':'关闭')+'</div>'
 html+=title('保存与迁移')+'<div class="list">'+row('export','导出进度','保存笔记、收藏、答题记录和学习位置')+row('import','导入进度','按每题最后修改时间合并')+(location.protocol==='https:'?row('offline','缓存全套原图','建议用 Wi-Fi，约 67 MB，保留在本浏览器'):'')+'</div><p class="hint mt">进度只保存在当前浏览器。更换设备、清理缓存或切换浏览器前，请先导出。</p>'
 html+=title('关于题目')+'<div class="box hint">依据《药物化学（第五版）》第 13–21 章课堂 PPT。页码按文件内顺序。正文、备注与图片检索未发现明确的课堂原题，练习均为自编。重点依据结构、机制、构效关系和易混处筛选，不代表老师划题或考试概率。<br><br>只用于课程学习。课件中药品上市情况、适应证等有年代限制，不用于诊疗决策。第 13 章 P9、P80 和第 20 章 P34 另附核对来源。</div>'
 }
 root.innerHTML='<div class="'+(tab==='home'||tab==='train'?'':'wide')+'">'+html+'</div>'
 if(storageError)root.insertAdjacentHTML('afterbegin','<div class="pit">本浏览器不能保存记录，请及时导出。</div>')
}
function modal(caption,content){
 panel.innerHTML=title(caption,btn('close',ico('close'),'circle','aria-label="关闭"'))+content
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function chapterPanel(n){
 const list=byChap(n),start=list.find(x=>!known(x))||list[0],at=lookup[db.last]?.ch==n?lookup[db.last]:start
 modal('第 '+n+' 章',`<h2>${CH[n].name}</h2><p class="hint mt">${CH[n].line}</p><div class="line">${btn('page:'+at.id,'从 P'+at.p+' 开始','primary grow')}${btn('find:'+n,'选页','soft')}</div>`+[['sprint','本章十问',10],['p','逐页复习',list.length],['hot','重点背诵',sum(list,x=>x.hot)],['c','结构识别',sum(byChap(n,exams),x=>x.k==='c')],['q','考点单选',sum(byChap(n,exams),x=>x.k==='q')],['test','闭卷回忆',list.length]].map(([k,label,len])=>row('run:'+k+':'+n,label,'',len+(k==='c'||k==='q'?' 题':' 页'))).join(''))
}
function qrow(x){
 let r=rec(x)
 return row('open:'+x.id,esc(x.k==='c'?'看结构选药名':x.k==='q'?x.q:x.t),loc(x)+' · '+kinds[x.k]+(miss(x)||again(x)?' · 待巩固':known(x)?' · 已掌握':'')+(r.note?'<div class="note">'+esc(r.note)+'</div>':''))
}
const selectCh=n=>`<select id="chapselect" aria-label="选择章节" class="grow"><option value="">全部章节</option>${keys.map(i=>`<option value="${i}" ${n==i?'selected':''}>第 ${i} 章　${CH[i].name}</option>`).join('')}</select>`
function find(n='',filter='all'){
 queryCh=n;queryK=filter;queryText=''
 modal('搜索与跳页',`<input id="query" class="full" placeholder="药名、机制、笔记或 13-20" aria-label="搜索关键词"><div class="line">${selectCh(n)}<input id="go" type="number" min="1" inputmode="numeric" placeholder="页码" style="width:78px" aria-label="页码">${btn('jump','跳转','soft')}</div><div class="filters" id="fbar"></div><div id="results"></div>`)
 el('query').oninput=e=>{queryText=e.target.value.trim();results()}
 el('chapselect').onchange=e=>{queryCh=e.target.value;results()}
 el('go').onkeydown=e=>{if(e.key==='Enter')jump()}
 results()
}
function norm(s){return s.toLowerCase().replaceAll('西格列汀','西他列汀').replace(/[ 　\-·]/g,'').replaceAll('α','alpha').replaceAll('β','beta')}
function filtered(){
 const list=queryK==='all'?pages:queryK==='hot'?pages.filter(x=>x.hot):queryK==='notes'?ALL.filter(x=>rec(x).note):queryK==='again'?ALL.filter(x=>again(x)||miss(x)):queryK==='star'?ALL.filter(x=>rec(x).star):exams.filter(x=>x.k===queryK)
 return byChap(queryCh,list).filter(x=>/^\d\d-\d+$/.test(queryText)?x.src===queryText:norm([x.t,x.q,x.a,x.tip,x.text,rec(x).note].join(' ')).includes(norm(queryText)))
}
function results(limit=60){
 const list=filtered()
 el('fbar').innerHTML=Object.entries({all:'逐页',hot:'重点',q:'单选',c:'结构',again:'待巩固',star:'收藏',notes:'笔记'}).map(([k,t])=>btn('filter:'+k,t,k===queryK?'sel':'')).join('')
 el('results').innerHTML=`<div class="line"><small class="grow">共 ${list.length} 项</small>${list.length?btn('fromlist','按结果练习 '+ico('arrow',16)):''}</div>`+list.slice(0,limit).map(qrow).join('')+(list.length>limit?btn('more:'+(limit+80),'显示更多','soft full mt'):'')
}
function jump(){const n=queryCh||current?.ch||lookup[db.last].ch,v=el('go').value,id=n+'-'+Number(v);if(lookup[id])start('p',n,id);else{el('go').value='';el('go').placeholder='1–'+byChap(n).length;el('go').focus()}}
function start(type,n='',id='',custom=null){
 let list=custom||byChap(n,({sprint:core,p:pages,test:pages,hot:pages.filter(x=>x.hot),c:exams.filter(x=>x.k==='c'),q:exams.filter(x=>x.k==='q'),mix:shuffle(exams).slice(0,10),wrong:exams.filter(miss),retry:pages.filter(again),star:ALL.filter(x=>rec(x).star),due:ALL.filter(due),notes:ALL.filter(x=>rec(x).note)})[type])
 if(!list.length){toast('这里还没有题目');return}
 panel.close();queue=list;chapter=n;mode=type;pos=Math.max(0,list.findIndex(x=>x.id===id));answerLog={};originTab=tab;reset()
}
function reset(){
 current=queue[pos];opened=false;picked=-1;draft='';order=shuffle(current.opts||[])
 shown=current.k==='p'&&mode==='p'&&!db.hide
 if(current.k==='p'){db.last=current.id;db.started=true;save()}
 exercise();window.scrollTo(0,0)
 if(queue[pos+1])new Image().src=path(queue[pos+1])
}
function structure(x){
 return `<svg viewBox="${x.crop.join(' ')}" role="img" aria-label="课件中的药物结构式" style="overflow:hidden"><image href="${path(x)}" x="0" y="0" width="1600" height="900"/></svg>`
}
function exercise(){
 const x=current,r=rec(x),free=x.k==='p',last=pos===queue.length-1
 const image=shown?btn('zoom',`<img src="${path(x)}" alt="${loc(x)} 课件原图"><span class="corner">${ico('zoom',16)}</span>`,'paper'):btn('show',ico('book',17)+'查看课件原图','folded')
 const kind=free?(x.kind||'问答'):kinds[x.k]
 const progress=`<div class="subbar">${btn('leave',ico('back',16)+(kinds[mode]||'筛选练习'))}<span class="small">${pos+1} / ${queue.length}</span>${btn('find:'+x.ch,'第 '+x.ch+' 章 · P'+x.p+' '+ico('filter',15))}</div>`
 let body=`<div class="meta">${chip('自编 · '+kind)}${x.hot&&free?chip('重点','hot'):''}${known(x)?chip('已掌握','yes'):again(x)||miss(x)?chip('待巩固','hot'):''}<span class="spacer"></span>${btn('star',ico('star',19)+(r.star?'已收藏':'收藏'),'link','aria-label="收藏本题"')}</div><div class="q">${esc(x.q)}</div>`
 if(free){
  body+=`<details ${draft?'open':''}><summary>写下答案或先口述</summary><textarea id="draft" placeholder="试着写出关键得分点…" rows="3">${esc(draft)}</textarea></details>`
 }else{
  body+=order.map((v,i)=>btn('pick:'+i,`<i>${'ABCD'[i]}</i><span>${esc(v)}</span>`,'option '+(opened?v===x.a?'right':picked===i?'wrong':'':''),opened?'disabled':'')).join('')
 }
 if(opened){
  body+=`<div class="ans" id="answer"><b>${free?'参考得分点':order[picked]===x.a?'回答正确':'正确答案为 '+ 'ABCD'[order.indexOf(x.a)]}</b>${(free?x.a:x.a+'。'+x.why).split(/(?=[①②③④⑤⑥⑦⑧])/).filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')}</div>`
  if(x.tip)body+=`<div class="pit"><b>${x.url?'课件勘误':'辨析与提示'}</b>${esc(x.tip)}${x.url?' <a href="'+x.url+'" target="_blank" rel="noreferrer">核对来源 ↗</a>':''}</div>`
  body+=`<div class="ref">${esc(CH[x.ch].name)} · PPT 第 ${x.p} 页${x.reason?'<br>优先复习依据 · '+esc(x.reason):''}</div>`
  if(!shown)body+=btn('source',ico('book',16)+'对照本页原图','soft full mt')
 }
 body+=`<div class="controls">${free?btn('note',ico('note',16)+(r.note?'查看笔记':'记笔记')):''}<span class="spacer"></span>${shown?btn('show','隐藏原图'):''}${!free&&opened?btn('page:'+x.src,'转到逐页复习'):''}</div>`
 root.innerHTML=progress+`<div class="study"><div class="left">${x.k==='c'?btn('structure',structure(x),'crop','aria-label="放大结构"'):''}${x.k==='c'&&!shown&&!opened?'':image}</div><div class="box">${body}</div></div>`
 if(el('draft'))el('draft').oninput=e=>draft=e.target.value
 dock.innerHTML=`<div class="foot practice">${btn('prev',ico('back'),'plain circle','aria-label="上一题" '+(pos===0?'disabled':''))}${free&&opened?btn('again','再看','again grow')+btn('ok','会了'+ico('next',15),'good grow'):free?btn('reveal','揭晓答案','primary grow'):btn('note',ico('note',18)+' 笔记','plain')}${free?btn('next',last?'结束':ico('next'),'plain circle','aria-label="下一题"'):btn('next',last?'查看结果':opened?'下一题':'先跳过','primary grow')}</div>`
}
function grade(good){
 const r=track(current)
 r.status=good?'ok':'again';r.ts=Date.now();r.level=good?Math.min(5,(r.level||0)+1):0
 r.due=good?Date.now()+[0,1,3,7,14,30][r.level]*86400000:0
 if(current.k!=='p'){r.tries=(r.tries||0)+1;r.right=(r.right||0)+Number(good);r.wrong=!good}
 answerLog[current.id]=good;save()
}
function next(){
 if(pos<queue.length-1){pos++;reset();return}
 const count=Object.keys(answerLog).length,ok=Object.values(answerLog).filter(Boolean).length,skipped=queue.filter(x=>answerLog[x.id]===undefined),bad=queue.filter(x=>answerLog[x.id]===false)
 const follow=mode==='p'&&Number(current.ch)<21
 modal('本组复习记录',`<div class="box"><h2>会了或答对 ${ok} / ${count}</h2><p class="hint mt">待巩固 ${bad.length} 题 · 未评或跳过 ${skipped.length} 题</p></div>`+(bad.length?btn('redo','重练待巩固题','primary full mt'):'')+(skipped.length?btn('skipset','继续未评题','soft full mt'):'')+(follow?btn('page:'+(Number(current.ch)+1)+'-1','下一章','primary full mt'):'')+btn('leave','返回','plain full mt'))
}
function reveal(i=-1){
 if(opened)return
 opened=true;picked=i
 if(i>=0)grade(order[i]===current.a)
 exercise()
 requestAnimationFrame(()=>{const a=el('answer');if(a&&a.getBoundingClientRect().bottom>innerHeight-95)window.scrollBy({top:Math.max(0,a.getBoundingClientRect().top-innerHeight*.34),behavior:'smooth'})})
}
function view(isChem){
 zoom.showModal();sc=1
 el('big').innerHTML=isChem?structure(current):`<img src="${path(current)}" alt="课件原图">`
 scale(1)
}
function scale(d){
 sc=Math.max(1,Math.min(6,sc*d))
 const b=el('big'),i=b.firstElementChild
 i.style.width=100*sc+'%'
 if(i.tagName.toLowerCase()==='svg')i.style.height=b.clientWidth*sc*current.crop[3]/current.crop[2]+'px'
 b.scrollLeft=(b.scrollWidth-b.clientWidth)/2;b.scrollTop=(b.scrollHeight-b.clientHeight)/2
}

function backup(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='药化进度-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
el('upload').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
  const b=JSON.parse(await f.text())
  if(b.v!==1||!b.records||!Object.hasOwn(lookup,b.last)||lookup[b.last].k!=='p')throw Error()
  let merged=0
  for(const [key,v] of Object.entries(b.records)){
   if(!Object.hasOwn(lookup,key)||!v||typeof v!=='object'||!Number.isFinite(v.ts)||v.ts<(db.records[key]?.ts||0))continue
   let r={ts:v.ts,status:['ok','again'].includes(v.status)?v.status:'',note:typeof v.note==='string'?v.note:'',star:!!v.star,wrong:!!v.wrong}
   for(const t of ['due','tries','right','level'])r[t]=Number.isFinite(v[t])?Math.max(0,v[t]):0
   db.records[key]=r;merged++
  }
  db.last=b.last;db.started=true;db.hide=!!b.hide;save();route('mine');toast('已合并 '+merged+' 条学习记录')
 }catch{toast('请选择本复习站导出的 JSON 文件')}
 e.target.value=''
}
let caching=false
async function cacheAll(){
 if(caching){toast('正在缓存，请保持本页打开');return}
 if(!('caches' in window)||!navigator.serviceWorker){toast('当前浏览器不支持离线缓存');return}
 caching=true
 try{
  await Promise.race([navigator.serviceWorker.ready,new Promise((_,r)=>setTimeout(r,8000))])
  const c=await caches.open('mc-slides-v1');let i=0,done=0,failed=0
  modal('缓存原图',`<p class="hint">保持页面打开。缓存完成后，用同一浏览器再次进入本站。</p><progress class="full mt" id="cbar" max="${pages.length}" value="0"></progress><p class="mt" id="cached">正在检查…</p>`)
  async function worker(){
   while(i<pages.length){
    let x=pages[i++],url=path(x)
    try{if(!await c.match(url)){const a=await fetch(url);if(!a.ok)throw Error();await c.put(url,a)}}catch{failed++}
    done++
    if(el('cached')){el('cached').textContent=`${done-failed} / ${pages.length} 页已缓存`;el('cbar').value=done}
   }
  }
  await Promise.all(Array.from({length:5},worker))
  const msg=failed?failed+' 页未缓存，联网后再试即可补齐':'全部原图已缓存，可断网复习'
  if(el('cached'))el('cached').textContent=msg;else toast(msg)
 }catch{toast('缓存失败，请检查网络和可用空间')}finally{caching=false}
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-do]');if(!b)return
 let [a,v,n]=b.dataset.do.split(':')
 switch(a){
 case 'home':case 'train':case 'errors':case 'mine':route(a);break
 case 'settings':route('mine');break
 case 'resume':start('p',lookup[db.last].ch,db.last);break
 case 'chap':chapterPanel(v);break
 case 'page':start('p',lookup[v].ch,v);break
 case 'open':if(panel.open&&el('results'))start('list','',v,filtered());else start(lookup[v].k,lookup[v].ch,v);break
 case 'find':find(v);break
 case 'filter':queryK=v;results();break
 case 'more':results(+v);break
 case 'fromlist':start('list','','',filtered());break
 case 'jump':jump();break
 case 'run':start(v,n);break
 case 'redo':case 'skipset':start('list','','',queue.filter(x=>answerLog[x.id]===(a==='redo'?false:undefined)));break
 case 'leave':route(originTab);break
 case 'close':if(zoom.open)zoom.close();else panel.close();break
 case 'prev':if(pos){pos--;reset()}break
 case 'next':next();break
 case 'again':case 'ok':grade(a==='ok');next();break
 case 'pick':reveal(+v);break
 case 'reveal':reveal();break
 case 'show':shown=!shown;exercise();break
 case 'zoom':case 'source':view(false);break
 case 'structure':view(true);break
 case 'bigger':scale(1.65);break
 case 'smaller':scale(1/1.65);break
 case 'star':{let r=track(current);r.star=!r.star;r.ts=Date.now();save();exercise();toast(r.star?'已收藏':'已取消收藏');break}
 case 'notes':find('','notes');break
 case 'note':modal('笔记 · '+loc(current),`<textarea rows="7" id="notetext" placeholder="记下容易漏写的条件、取代位置或关键词…">${esc(rec(current).note)}</textarea>${btn('savenote','保存笔记','primary mt full')}`);el('notetext').focus();break
 case 'savenote':{let r=track(current);r.note=el('notetext').value.trim();r.ts=Date.now();save();panel.close();exercise();toast('笔记已保存');break}
 case 'toggle':db.hide=!db.hide;save();route('mine');break
 case 'export':backup();break
 case 'import':el('upload').click();break
 case 'offline':cacheAll();break
 }
})
document.addEventListener('keydown',e=>{
 if(!current||panel.open||zoom.open||e.target.matches('input,textarea,select,button')||e.repeat)return
 if(e.key==='ArrowRight')next()
 if(e.key==='ArrowLeft'&&pos){pos--;reset()}
 if(e.code==='Space'&&current.k==='p'&&!opened){e.preventDefault();reveal()}
 if(current.k!=='p'&&'1234'.includes(e.key)&&e.key)reveal(Number(e.key)-1)
})
el('big').ondblclick=()=>scale(sc>1?1/sc:2)
route('home')
const landing=new URLSearchParams(location.search)
if(keys.includes(landing.get('ch'))&&landing.get('practice')==='sprint')start('sprint',landing.get('ch'))
if(lookup[landing.get('page')]?.k==='p')start('p',lookup[landing.get('page')].ch,landing.get('page'))
if(location.protocol==='https:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})

