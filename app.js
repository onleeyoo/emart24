// 이마트24 시즌2: 대시보드(/dashboard)와 편집자 페이지(/editors)가 같이 쓰는 코드
(()=>{
const PAGE=document.body.dataset.page==='editor'?'editor':'dash';
const $=i=>document.getElementById(i);
// 편집 가이드. 내용은 서버(emart24_guide)에 있고 로그인하면 받아온다. 고치는 건 편집 가이드 화면에서 한다
let G={rev:0,must:[],concept:[],sections:[]};
// 누구에게나 같은 기본 자료. 회차별 자료는 대시보드에서 추가합니다
const FILES=[{label:'바른한글 맞춤법 검사기',url:'https://nara-speller.co.kr/speller/'}];

// ───── 일정 데이터 ─────
// 일정이 바뀌면 여기 날짜만 고치면 타임라인·카드·표가 함께 바뀝니다
const SHOOT='2027-01-21', START='2027-01-21', DAYS=100;
const HOLS=[{n:'설 연휴',d:['2027-02-06','2027-02-07','2027-02-08','2027-02-09']},{n:'삼일절',d:['2027-03-01']}], HOL=HOLS.flatMap(h=>h.d);
// 페이지에서 끌어서 바꾼 날짜(DB emart24_dates)가 있으면 아래 날짜보다 그쪽이 우선입니다
// est:1 은 예상 촬영일 표시. 확정되면 shoot 날짜를 고치고 est:1 을 지우세요
// 촬영본 전달(give)은 적지 않으면 촬영 다음날이고, 촬영일을 옮기면 따라간다
// 선택 항목: give, post3 후반 3차, sdraft 숏폼 1차, clip 숏폼 구간제안, thumb 썸네일
const EP=[
 {n:'티징',shoot:SHOOT,cut1:'2027-01-25',cut2:'2027-01-27',post1:null,post2:'2027-01-29',pub:'2027-02-05',s:[]},
 {n:'1화',shoot:SHOOT,cut1:'2027-01-26',cut2:'2027-01-28',post1:'2027-02-01',post2:'2027-02-03',post3:'2027-02-05',sdraft:'2027-02-09',pub:'2027-02-10',s:['2027-02-11','2027-02-12']},
 {n:'2화',shoot:SHOOT,cut1:'2027-01-29',cut2:'2027-02-01',post1:'2027-02-06',post2:'2027-02-10',post3:'2027-02-15',sdraft:'2027-02-16',pub:'2027-02-17',s:['2027-02-18','2027-02-19']},
 {n:'3화',shoot:'2027-02-01',est:1,cut1:'2027-02-05',cut2:'2027-02-11',post1:'2027-02-15',post2:'2027-02-17',post3:'2027-02-22',sdraft:'2027-02-23',pub:'2027-02-24',s:['2027-02-25','2027-02-26']},
 {n:'4화',shoot:'2027-02-01',est:1,cut1:'2027-02-16',cut2:'2027-02-18',post1:'2027-02-22',post2:'2027-02-24',post3:'2027-02-26',sdraft:'2027-03-02',pub:'2027-03-03',s:['2027-03-04','2027-03-05']},
 {n:'5화',shoot:'2027-02-18',est:1,cut1:'2027-02-23',cut2:'2027-02-25',post1:'2027-03-02',post2:'2027-03-03',post3:'2027-03-08',sdraft:'2027-03-09',pub:'2027-03-10',s:['2027-03-11','2027-03-12']},
 {n:'6화',shoot:'2027-02-18',est:1,cut1:'2027-03-02',cut2:'2027-03-04',post1:'2027-03-08',post2:'2027-03-10',post3:'2027-03-15',sdraft:'2027-03-16',pub:'2027-03-17',s:['2027-03-18','2027-03-19']},
 {n:'7화',shoot:'2027-03-04',est:1,cut1:'2027-03-09',cut2:'2027-03-11',post1:'2027-03-15',post2:'2027-03-17',post3:'2027-03-22',sdraft:'2027-03-23',pub:'2027-03-24',s:['2027-03-25','2027-03-26']},
 {n:'8화',shoot:'2027-03-04',est:1,cut1:'2027-03-16',cut2:'2027-03-18',post1:'2027-03-22',post2:'2027-03-24',post3:'2027-03-29',sdraft:'2027-03-30',pub:'2027-03-31',s:['2027-04-01','2027-04-02']},
 {n:'9화',shoot:'2027-03-18',est:1,cut1:'2027-03-23',cut2:'2027-03-25',post1:'2027-03-29',post2:'2027-03-31',post3:'2027-04-05',sdraft:'2027-04-06',pub:'2027-04-07',s:['2027-04-08','2027-04-09']},
 {n:'10화',shoot:'2027-03-18',est:1,cut1:'2027-03-30',cut2:'2027-04-01',post1:'2027-04-05',post2:'2027-04-07',post3:'2027-04-12',sdraft:'2027-04-13',pub:'2027-04-14',s:['2027-04-15','2027-04-16']},
 {n:'11화',shoot:'2027-04-01',est:1,cut1:'2027-04-06',cut2:'2027-04-08',post1:'2027-04-12',post2:'2027-04-14',post3:'2027-04-19',sdraft:'2027-04-20',pub:'2027-04-21',s:['2027-04-22','2027-04-23']},
 {n:'12화',shoot:'2027-04-01',est:1,cut1:'2027-04-13',cut2:'2027-04-15',post1:'2027-04-19',post2:'2027-04-21',post3:'2027-04-26',sdraft:'2027-04-27',pub:'2027-04-28',s:['2027-04-29','2027-04-30']}];
// clip·thumb 날짜를 안 적으면 구간제안은 후반 1차 2일 전(주말·공휴일이면 앞 평일), 썸네일은 후반 마지막 차수와 같은 날
const D=s=>Date.parse(s+'T00:00:00Z')/864e5, W='일월화수목금토';
const f=n=>{const d=new Date(n*864e5);return{m:d.getUTCMonth()+1,d:d.getUTCDate(),w:W[d.getUTCDay()]}};
const md=s=>{const x=f(D(s));return x.m+'/'+x.d}, full=s=>md(s)+'('+f(D(s)).w+')';
const today=Math.floor((Date.now()+9*36e5)/864e5), S=D(START), col=n=>n-S+3;
const iso=n=>new Date(n*864e5).toISOString().slice(0,10);
const dd=s=>{const n=D(s)-today;return n>0?'D-'+n:n?'D+'+-n:'오늘'};
const STAGE={give:'촬영본 전달',cut1:'컷편 1차',cut2:'컷편 2차',post1:'후반 1차',post2:'후반 2차',post3:'후반 3차',sdraft:'숏폼 1차',clip:'숏폼 구간제안',thumb:'썸네일'};
const BARS=['cut1','cut2','post1','post2','post3'];
// 편집자가 넘기는 단계(전달 체크 대상)와 피드백을 받는 차수
const DSTAGE=['cut1','cut2','post1','post2','post3','sdraft'];
const FSTAGE={cut1:'컷편 1차',cut2:'컷편 2차',post1:'후반 1차',post2:'후반 2차',post3:'후반 3차',short:'숏폼'};
const SRC={'내부':'s-in','대행사':'s-ag','광고주':'s-cl'};
const roleOf=k=>k.startsWith('cut')?'cut':'post';
const LABEL=(e,k)=>k==='post2'&&!e.post1?'후반':({shoot:'촬영',pub:'발행',s0:'숏폼 발행 1',s1:'숏폼 발행 2'})[k]||STAGE[k];
// 기본 날짜. 막대마다 시작(from)과 끝을 따로 가지므로 하나를 바꿔도 옆 막대는 그대로다
const BASE=EP.map(e=>{const b={...e,give:e.give||iso(D(e.shoot)+1),s0:e.s[0],s1:e.s[1],from:{}};let p=b.give;BARS.forEach(k=>{if(e[k]){b.from[k]=iso(D(p)+1);p=e[k]}});
 if(!b.clip&&e.post1&&e.s.length){let n=D(e.post1)-2;while('토일'.includes(f(n).w)||HOL.includes(iso(n)))n--;b.clip=iso(n)}b.thumb=b.thumb||e.post3||e.post2;return b});
// 저장된 날짜를 기본 날짜 위에 덮어쓴다. X={회차:{단계:{s:시작,d:끝}}}, 막대가 아니면 s는 없다
let X={};
function applyDates(){EP.forEach((e,i)=>{const b=BASE[i],x=X[e.n]||{},g=k=>b[k]&&x[k]?x[k].d:b[k];
 ['shoot','pub',...Object.keys(STAGE)].forEach(k=>e[k]=g(k));if(!x.give&&e.shoot!==b.shoot)e.give=iso(D(e.shoot)+1);e.s=[g('s0'),g('s1')].filter(Boolean);
 e.from={};BARS.forEach(k=>{if(!b[k])return;const v=(x[k]&&x[k].s)||b.from[k];e.from[k]=v>e[k]?e[k]:v})})}
applyDates();

// ───── 화면 틀 ─────
// 표 머리글 아이콘
const IC={who:'<circle cx="8" cy="5" r="2.75"/><path d="M2.75 13.5c.5-2.75 2.5-4.25 5.25-4.25s4.75 1.5 5.25 4.25"/>',date:'<rect x="2.25" y="3.25" width="11.5" height="10.5" rx="1.5"/><path d="M2.25 6.75h11.5M5.25 1.75v3M10.75 1.75v3"/>',check:'<rect x="2.25" y="2.25" width="11.5" height="11.5" rx="2"/><path d="M5 8.25l2 2 4-4.5"/>',fb:'<path d="M2.25 3.25h11.5v8H7.5l-3 2.5v-2.5H2.25z"/>'};
const th=(k,t)=>`<th><span class="hd"><svg viewBox="0 0 16 16" aria-hidden="true">${IC[k]}</svg>${t}</span></th>`;
const NAV=PAGE==='dash'?[['home','현황'],['plan','일정'],['fb','피드백'],['guide','편집 가이드'],['files','자료'],['acct','계정']]
 :[['home','내 작업'],['plan','일정'],['fb','피드백'],['guide','편집 가이드'],['files','자료']];
$('nav').innerHTML=NAV.map(([k,t])=>`<button type="button" data-v="${k}">${t}<i></i></button>`).join('');
$('main').innerHTML=`<section id="gate" class="gate" hidden></section>
${NAV.map(([k])=>`<section id="v-${k}" class="view${k==='plan'?' wide':''}" hidden></section>`).join('')}
<p class="msg" id="msg" role="status"></p>
<dialog id="dlg" aria-labelledby="dlgt"><form id="lf"><h2 id="dlgt">로그인</h2><label>이름<input id="em" autocomplete="username" required></label><label>비밀번호<input type="password" id="pw" autocomplete="current-password" required></label>
<p class="msg bad" id="lmsg" role="alert"></p><div class="row"><button type="button" class="btn" id="lno">취소</button><button class="btn pri">로그인</button></div></form></dialog>`;
$('v-plan').innerHTML=`<h1>제작 일정</h1>
<div class="bartop"><span class="vw" id="vw" role="group" aria-label="보기 방식"><button type="button" data-v="cal">달력으로 보기</button><button type="button" data-v="table">표로 보기</button></span><span id="jump"></span></div>
<div class="box" id="tbox" hidden tabindex="0" aria-label="전체 일정표"><table><thead><tr><th>구분</th>${['컷','후반','PM'].map(t=>th('who',t)).join('')}${['촬영','촬영본 전달','컷편 1차','컷편 2차','후반 1차','후반 2차','후반 3차','숏폼 구간제안','썸네일','숏폼 1차','롱폼 발행','숏폼 발행 1','숏폼 발행 2'].map(t=>th('date',t)).join('')}</tr></thead><tbody id="tb"></tbody></table></div>
<div class="box gantt" tabindex="0" aria-label="제작 타임라인"><div class="g" id="g"></div></div>
<div class="legend" id="lg"><span><i style="background:#a3d6d6"></i>1차까지</span><span><i style="background:#dff1f1"></i>2·3차까지</span><span><i style="background:#37352f"></i>촬영·발행</span><span><i style="box-shadow:inset 0 0 0 1.5px #37352f"></i>숏폼 발행</span><span><i style="background:#fdebec"></i>공휴일</span><span><i style="border:1.5px dashed #37352f"></i>예상 촬영일</span><span><i style="border-radius:50%;background:#37352f"></i>숏폼 구간제안</span><span><i style="box-shadow:inset 0 0 0 1.5px #37352f"></i>썸네일</span></div>
<div class="legend"><span>시사: 1차 내부시사, 2차 대행사, 3차 클라이언트</span></div>`;

// ───── 상태 ─────
let A={};const ROLES=[['cut','컷'],['post','후반'],['master','PM']];
let canEdit=false;
let me=null,people=null,cur=null,FB=[],LK=[],DV={},AC=[],loaded=false;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), who=(e,k)=>esc((A[e.n]||{})[k]);
const mgr=()=>!!me&&me.role==='manager';
// 정해 둔 다섯 명 외에 추가한 사람은 이름으로 남은 색 중 하나를 고른다
const TINT=['유정','이찬영','김다운','조수빈','조은빈'];
const tint=n=>{const i=TINT.indexOf(n);return 'p'+(i>=0?i:5+[...n].reduce((a,c)=>a+c.codePointAt(0),0)%3)};
const ptag=n=>n?`<span class="tg ${tint(n)}">${esc(n)}</span>`:'<span class="dim">미정</span>';
// 담당자 칸: 바꿀 수 있는 화면(대시보드)에서는 버튼, 편집자 페이지에서는 이름표
const pick=(e,k)=>PAGE==='dash'
 ?`<button type="button" class="pk ${who(e,k)?tint(A[e.n][k]):'no'}" data-ep="${e.n}" data-k="${k}" aria-haspopup="dialog" aria-expanded="false" aria-label="${e.n} ${ROLES.find(x=>x[0]===k)[1]} 담당자: ${who(e,k)||'미정'}">${who(e,k)||'미정'}</button>`
 :`<span class="pk ${who(e,k)?tint(A[e.n][k]):'no'}">${who(e,k)||'미정'}</span>`;

// 누르면 바로 고치는 칸
const dateOf=(e,k)=>k==='s0'||k==='s1'?e.s[+k[1]]:e[k];
const dcell=(e,k,t)=>canEdit&&dateOf(e,k)?`<button type="button" class="cel" data-ed="date" data-ep="${e.n}" data-k="${k}" aria-haspopup="dialog" aria-expanded="false" aria-label="${e.n} ${LABEL(e,k)} 날짜 바꾸기: ${full(dateOf(e,k))}">${t}</button>`:t;

// ───── 타임라인 ─────
let dr=null,h='';const starts=[],SH=[];
function drawGantt(){h='';
const put=(cls,r,a,b,t='',at='')=>h+=`<div class="${cls}" ${at} style="grid-row:${r};grid-column:${col(a)}/${col(b)+1}">${t}</div>`;
SH.length=0;EP.forEach((e,i)=>{const l=SH[SH.length-1];if(l&&l.b0===BASE[i].shoot){l.b=i;if(i)l.n.push(e.n)}else SH.push({b0:BASE[i].shoot,d:e.shoot,est:e.est,a:i,b:i,n:[e.n]})});
const last=3+EP.length;
h+=`<div class="corner" style="grid-row:1/4;grid-column:1"><span>회차</span></div><div class="picks" style="grid-row:1/4;grid-column:2">${ROLES.map(x=>`<span>${x[1]}</span>`).join('')}</div>`;
starts.length=0;
for(let i=0;i<DAYS;i++){const n=S+i,x=f(n),hol=HOL.some(v=>D(v)===n);
 put('bgc'+(hol?' hol':'토일'.includes(x.w)?' off':''),`1/${last+1}`,n,n);
 put('day'+(hol||x.w==='일'?' r':''),3,n,n,`<b>${x.d}</b>${x.w}`);
 if(i===0||x.d===1)starts.push([n,x.m]);}
starts.forEach(([n,m],k)=>put('mon',1,n,k+1<starts.length?starts[k+1][0]-1:S+DAYS-1,`<span>${m}월</span>`));
HOLS.forEach(o=>put('hl',2,D(o.d[0]),D(o.d[o.d.length-1]),o.n));
const rows=[];
EP.forEach((e,i)=>{const r=4+i,c=' c'+i%3;
 h+=`<div class="side${c}" style="grid-row:${r};grid-column:1"><div><strong>${e.n}</strong><span>${full(e.pub)}<em> 발행</em></span></div></div><div class="picks" style="grid-row:${r};grid-column:2">${ROLES.map(x=>pick(e,x[0])).join('')}</div>`;
 h+=`<div class="rule" style="grid-row:${r};grid-column:3/-1"></div>`;
 const rz=(k,x)=>`<i class="rz ${x}" data-mv="${k}" data-ep="${e.n}" data-side="${x}"></i>`;
 // 겹치는 블록은 아래 줄로 내려서 모두 보이게 한다
 const lanes=[],items=[],add=(cls,a,b,t,k)=>items.push({cls,a,b,t,k});
 if(e.give)add('step'+c,D(e.give),D(e.give),'촬영본<br>전달','give');
 [['cut1','b1','컷편 1차'],['cut2','b2','2차'],['post1','b1','후반 1차'],['post2','b2',e.post1?'2차':'후반'],['post3','b2','3차']].forEach(([k,cls,name])=>{if(!e[k])return;
  const a=D(e.from[k]),b=D(e[k]),w=b-a+1;
  // 칸이 좁으면 글자를 줄인다
  add('bar '+cls+c,a,b,rz(k,'l')+(w<2?'':w<3&&name.length>3?name.slice(-2)+' ':name+' ')+md(e[k])+rz(k,'r'),k)});
 if(e.sdraft)add('step'+c,D(e.sdraft),D(e.sdraft),'숏폼<br>1차','sdraft');
 add('pub',D(e.pub),D(e.pub),i?'본편':'티징','pub');
 e.s.forEach((x,j)=>add('pub s',D(x),D(x),'숏폼','s'+j));
 items.forEach(o=>{let l=0;while((lanes[l]||[]).some(q=>o.a<=q.b&&q.a<=o.b))l++;(lanes[l]=lanes[l]||[]).push(o);o.l=l});
 items.forEach(o=>h+=`<div class="${o.cls}${dr&&dr.k===o.k&&dr.eps.includes(e.n)?' on':''}" data-mv="${o.k}" data-ep="${e.n}" style="grid-row:${r};grid-column:${col(o.a)}/${col(o.b)+1};margin-top:${8+o.l*36}px">${o.t}</div>`);
 const sub=(k,cls,t)=>put('sub1'+cls+(dr&&dr.k===k&&dr.eps.includes(e.n)?' on':''),r,D(e[k]),D(e[k])+3,`<b>${t}</b>`,`data-mv="${k}" data-ep="${e.n}"`);
 // 두 표시가 가까우면 구간제안을 한 줄 위로 올린다
 const near=e.clip&&Math.abs(D(e.clip)-D(e.thumb))<3;
 if(e.clip)sub('clip',near?' up':'','숏폼 구간제안');
 sub('thumb',' t','썸네일');
 rows.push(lanes.length*36+(near?56:36));
});
SH.forEach(o=>put('shoot'+(o.est?' est':'')+(dr&&dr.k==='shoot'&&dr.eps.includes(o.n[0])?' on':''),`${4+o.a}/${5+o.b}`,D(o.d),D(o.d),'촬영',`data-mv="shoot" data-ep="${o.n[0]}"`));
if(today>=S&&today<S+DAYS)put('now',`4/${last+1}`,today,today);
$('g').style.gridTemplateRows=`28px 18px 44px ${rows.map(x=>x+'px').join(' ')}`;
$('g').innerHTML=h;
}
drawGantt();
const box=document.querySelector('.gantt'), go=n=>{const w=$('g').querySelector('.bgc').getBoundingClientRect().width;const k=$('g').querySelector('.picks'),off=getComputedStyle(k).position==='sticky'||n===S?0:k.offsetWidth;box.scrollLeft=off+(n-S)*w};
$('jump').innerHTML=starts.filter(x=>x[0]<D('2027-05-01')).map(([n,m])=>`<button type="button" data-n="${n}">${m}월</button>`).join('');
$('jump').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.n)};
const td=(e,k,n='없음')=>{const s=dateOf(e,k);return s?`<td class="${canEdit?'ec':''}">${dcell(e,k,full(s)+(k==='shoot'&&e.est?' 예상':''))}</td>`:'<td class="none">'+n+'</td>'};
function drawLists(){
 $('tb').innerHTML=EP.map((e,i)=>`<tr><th><i class="tag c${i%3}"></i>${e.n}</th>${ROLES.map(x=>`<td class="pc">${pick(e,x[0])}</td>`).join('')}${td(e,'shoot')}${['give','cut1','cut2','post1','post2','post3','clip','thumb','sdraft','pub'].map(k=>td(e,k,['give','post3','clip','sdraft'].includes(k)?'-':'없음')).join('')}${td(e,'s0')}${td(e,'s1')}</tr>`).join('');
}
drawLists();

// ───── 서버 ─────
const API='https://dmpfjmcxnvslzsjvhmjh.supabase.co';
let tok=null;
try{tok=localStorage.getItem('em24_s')}catch(e){}
// 저장된 로그인을 확인하는 동안에는 로그인 화면을 띄우지 않는다
let checking=!!tok;
const keep=t=>{tok=t;try{t?localStorage.setItem('em24_s',t):localStorage.removeItem('em24_s')}catch(e){}};
let sayT;const say=(t,bad)=>{$('msg').textContent=t;$('msg').className='msg'+(bad?' bad':'');clearTimeout(sayT);if(t!=='저장 중')sayT=setTimeout(()=>$('msg').textContent='',bad?7000:3500)};
// 읽기와 쓰기 모두 emart24 함수(로그인)를 거친다
async function call(a,body={}){
 const r=await fetch(API+'/functions/v1/emart24',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a,t:tok,...body})});
 const j=await r.json().catch(()=>({}));if(r.ok)return j;
 throw Object.assign(Error(r.status===401&&a!=='login'?'auth':'save'),{text:j.error,status:r.status});
}
const redraw=()=>{const sx=box.scrollLeft;drawGantt();drawLists();box.scrollLeft=sx;draw()};
const fail=e=>{if(e.message==='auth'){logout('로그인이 풀렸어요. 다시 로그인해 주세요')}else say(e.text||'저장하지 못했어요. 잠시 후 다시 해 주세요',1)};
// 저장 요청을 보내고, 되면 받아온 내용으로 화면을 다시 그린다
async function act(a,body,done){say('저장 중');try{const j=await call(a,body);if(j.data)setData(j.data);if(j.accounts)AC=j.accounts;draw();say(done||'저장했어요');return true}catch(e){fail(e);return false}}
function setData(d){FB=d.feedback||[];LK=d.links||[];DV={};(d.deliver||[]).forEach(x=>DV[x.ep+'|'+x.stage]=x);loaded=true}
// 저장된 담당자와 날짜. 막대를 끌거나 담당자를 고르는 중이면 건드리지 않는다
function setPlan(p){if(!p||dr||!pop.hidden||!ed.hidden)return;
 A={};p.assign.forEach(x=>(A[x.ep]=A[x.ep]||{})[x.role]=x.name);X={};p.dates.forEach(x=>(X[x.ep]=X[x.ep]||{})[x.stage]={s:x.s,d:x.d});applyDates();redraw()}
const enter=j=>{checking=false;me={name:j.name,role:j.role,dates:!!j.dates,assign:!!j.assign};people=j.people||[];if(j.data)setData(j.data);if(j.accounts)AC=j.accounts;if(!mgr())gEd=null;setGuide(j.guide);setPlan(j.plan);setEdit(me.dates&&PAGE==='dash');draw()};
function logout(t){keep(null);me=null;people=null;FB=[];LK=[];DV={};AC=[];loaded=false;setGuide();A={};X={};applyDates();redraw();setEdit(false);draw();if(t)say(t,1)}
async function session(){
 if(!tok)return false;
 try{enter(await call('me'));return true}
 catch(e){if(e.message==='auth')keep(null);if(checking){checking=false;draw()}if(e.message!=='auth')say('불러오지 못했어요. 새로고침해 주세요',1);return false}
}

// ───── 담당자 고르기 (대시보드) ─────
const cell=(ep,k)=>[...document.querySelectorAll('button.pk')].find(b=>b.dataset.ep===ep&&b.dataset.k===k&&b.offsetParent);
async function save(ep,k,name){
 const old=(A[ep]||{})[k]||'';if(name===old)return;
 say('저장 중');
 try{
  await call('assign',{ep,role:k,name});
  A[ep]={...A[ep]};if(name)A[ep][k]=name;else delete A[ep][k];
  redraw();const c=cell(ep,k);if(c)c.focus({preventScroll:true});say(`${ep} ${ROLES.find(x=>x[0]===k)[1]} 담당자 저장 완료: ${name||'미정'}`);
 }catch(e){fail(e)}
}
async function addPerson(name){
 if(people.includes(name))return true;
 say('저장 중');
 try{await call('person',{name});people.push(name);return true}
 catch(e){fail(e);return false}
}
const pop=document.createElement('div');pop.className='pop';pop.hidden=true;pop.setAttribute('role','dialog');document.body.append(pop);
function closePop(back){if(pop.hidden)return;pop.hidden=true;const c=cell(cur.ep,cur.k);if(c){c.setAttribute('aria-expanded','false');if(back)c.focus({preventScroll:true})}}
function openPop(ep,k){
 const c=cell(ep,k);if(!c)return;closePop();cur={ep,k};
 const v=(A[ep]||{})[k]||'',names=[...new Set([...people,...(v?[v]:[])])];
 pop.setAttribute('aria-label',`${ep} ${ROLES.find(x=>x[0]===k)[1]} 담당자 고르기`);
 pop.innerHTML=names.map(n=>`<button type="button" data-n="${esc(n)}"><span class="tg ${tint(n)}">${esc(n)}</span>${n===v?'<span aria-label="선택됨">✓</span>':''}</button>`).join('')+'<hr>'+(v?'<button type="button" class="sub" data-n="">비우기</button>':'')+'<button type="button" class="sub" data-add>+ 이름 추가</button>';
 pop.hidden=false;c.setAttribute('aria-expanded','true');
 const r=c.getBoundingClientRect(),hh=pop.offsetHeight;cur.y=r.top;cur.x=r.left;
 pop.style.left=Math.max(8,Math.min(r.left,innerWidth-208))+'px';
 pop.style.top=(r.bottom+4+hh>innerHeight&&r.top-4-hh>0?r.top-4-hh:r.bottom+4)+'px';
 pop.querySelector('button').focus({preventScroll:true});
}
pop.onclick=e=>{const b=e.target.closest('button');if(!b)return;const {ep,k}=cur;
 if('add' in b.dataset){const n=document.createElement('input');n.maxLength=20;n.placeholder='이름 쓰고 Enter';n.setAttribute('aria-label','추가할 이름');n.enterKeyHint='done';b.replaceWith(n);n.focus();
  n.onkeydown=async v=>{if(v.isComposing||v.key!=='Enter')return;const t=n.value.trim();if(!t||n.disabled)return;n.disabled=true;const ok=await addPerson(t);closePop(1);if(ok)save(ep,k,t)};return}
 closePop(1);save(ep,k,b.dataset.n)};
pop.onkeydown=e=>{if(e.key==='Escape')return closePop(1);
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const l=[...pop.querySelectorAll('button,input')],i=l.indexOf(document.activeElement);l[(i+(e.key==='ArrowDown'?1:-1)+l.length)%l.length].focus()}};
document.addEventListener('pointerdown',e=>{if(!pop.contains(e.target)&&!e.target.closest('.pk'))closePop()});
addEventListener('scroll',e=>{if(pop.hidden||e.target===pop||pop.querySelector('input'))return;const c=cell(cur.ep,cur.k),r=c&&c.getBoundingClientRect();if(!r||Math.abs(r.top-cur.y)+Math.abs(r.left-cur.x)>4)closePop()},true);
document.addEventListener('click',e=>{const b=e.target.closest('button.pk')||(e.target.closest('td.pc')||e).querySelector?.('button.pk');if(!b)return;const {ep,k}=b.dataset;
 if(!pop.hidden&&cur.ep===ep&&cur.k===k)return closePop(1);
 if(me&&me.assign)return openPop(ep,k);
 say('담당자는 PD·PM 계정만 바꿀 수 있어요',1)});

// ───── 로그인 ─────
const login=()=>{$('lmsg').textContent='';$('dlg').showModal()};
$('lno').onclick=()=>$('dlg').close();
$('lf').onsubmit=async e=>{e.preventDefault();$('lmsg').textContent='';
 try{const j=await call('login',{user:$('em').value.trim(),password:$('pw').value});keep(j.t);$('pw').value='';$('dlg').close();enter(j);say(j.name+'님, 로그인했어요')}
 catch(x){$('lmsg').textContent=x.text||'로그인하지 못했어요. 잠시 후 다시 해주세요'}};

// ───── 날짜 바꾸기 (대시보드, 날짜 권한이 있는 계정) ─────
// 가운데를 끌면 블록이 통째로 옮겨지고, 막대 끝을 끌면 그쪽만 늘거나 준다. 다른 블록은 움직이지 않는다
function setEdit(on){canEdit=!!on;document.body.classList.toggle('ed',canEdit);drawLists();showView()}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const setX=(eps,k,v)=>{eps.forEach(n=>{X[n]={...X[n]};if(v[n])X[n][k]=v[n];else delete X[n][k]});applyDates();const sx=box.scrollLeft;drawGantt();drawLists();box.scrollLeft=sx};
const range=v=>v.s&&v.s!==v.d?full(v.s)+' ~ '+full(v.d):full(v.d);
$('g').addEventListener('pointerdown',ev=>{const t=ev.target.closest('[data-mv]');if(!t||!canEdit||dr||ev.button)return;
 const k=t.dataset.mv,isBar=BARS.includes(k),side=t.dataset.side||'';
 // 손가락으로는 막대 가운데를 밀 때 달력이 스크롤되게 두고, 끝만 잡을 수 있게 한다
 if(ev.pointerType==='touch'&&isBar&&!side)return;
 ev.preventDefault();
 const i=EP.findIndex(x=>x.n===t.dataset.ep),e=EP[i],eps=k==='shoot'?SH.find(o=>o.n.includes(e.n)).n.slice():[e.n],d=k==='s0'||k==='s1'?e.s[+k[1]]:e[k];
 const now={s:isBar?e.from[k]:null,d},old={};eps.forEach(n=>old[n]=(X[n]||{})[k]);
 dr={id:ev.pointerId,k,eps,side,isBar,now,v:now,old,x:ev.clientX,sx:box.scrollLeft,w:$('g').querySelector('.bgc').getBoundingClientRect().width};
 $('g').setPointerCapture(ev.pointerId);document.body.classList.add('drag');if(side)document.body.classList.add('size')});
$('g').addEventListener('pointermove',ev=>{if(!dr||ev.pointerId!==dr.id)return;
 const m=Math.round((ev.clientX-dr.x+box.scrollLeft-dr.sx)/dr.w),b=D(dr.now.d),a=dr.now.s?D(dr.now.s):b,E=S+DAYS-1;let na=a,nb=b;
 if(dr.side==='l')na=clamp(a+m,S,b);else if(dr.side==='r')nb=clamp(b+m,a,E);else{const q=clamp(m,S-a,E-b);na=a+q;nb=b+q}
 const v={s:dr.isBar?iso(na):null,d:iso(nb)};if(v.s===dr.v.s&&v.d===dr.v.d)return;
 dr.v=v;setX(dr.eps,dr.k,Object.fromEntries(dr.eps.map(n=>[n,v])))});
const endDrag=()=>{const r=dr;dr=null;document.body.classList.remove('drag','size');return r};
const cancelDrag=()=>{if(dr){const r=endDrag();setX(r.eps,r.k,r.old)}};
$('g').addEventListener('pointercancel',cancelDrag);
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')cancelDrag()});
// 화면에는 이미 반영된 날짜를 저장하고, 실패하면 되돌린다
async function saveDates(eps,k,v,old){
 redraw();say('저장 중');
 const e=EP.find(x=>x.n===eps[0]);
 try{await call('dates',{rows:eps.map(ep=>({ep,stage:k,...v}))});say(`${eps.join('·')} ${LABEL(e,k)}: ${range(v)}`)}
 catch(x){if((X[eps[0]]||{})[k]===v){setX(eps,k,old);draw()}if(x.message==='auth')fail(x);else say('날짜를 저장하지 못해서 되돌렸어요. 잠시 후 다시 해주세요',1)}
}
$('g').addEventListener('pointerup',ev=>{if(!dr||ev.pointerId!==dr.id)return;
 const {k,eps,v,now,old}=endDrag();if(v.s===now.s&&v.d===now.d)return setX(eps,k,old);
 saveDates(eps,k,v,old)});

// ───── 칸 눌러서 고치기: 날짜는 달력, 전달은 체크 목록 ─────
const ed=document.createElement('div');ed.className='pop ed2';ed.hidden=true;ed.setAttribute('role','dialog');document.body.append(ed);
let ec=null; // 열려 있는 칸 {t:date|dv, ep, k, eps, m:보는 달, y, x, busy}
const ecell=()=>ec&&[...document.querySelectorAll('[data-ed]')].find(b=>b.dataset.ed===ec.t&&b.dataset.ep===ec.ep&&(b.dataset.k||'')===ec.k&&b.offsetParent);
function closeEd(back){if(!ec)return;const c=ecell();ec=null;ed.hidden=true;if(c){c.setAttribute('aria-expanded','false');if(back)c.focus({preventScroll:true})}}
function placeEd(){const c=ecell();if(!c)return closeEd();c.setAttribute('aria-expanded','true');
 const r=c.getBoundingClientRect(),hh=ed.offsetHeight;ec.y=r.top;ec.x=r.left;
 ed.style.left=Math.max(8,Math.min(r.left,innerWidth-ed.offsetWidth-8))+'px';
 ed.style.top=Math.max(8,r.bottom+4+hh>innerHeight?(r.top-4-hh>0?r.top-4-hh:innerHeight-hh-8):r.bottom+4)+'px'}
function openEd(t,ep,k){closePop();closeEd();const e=EP.find(x=>x.n===ep);
 ec={t,ep,k,eps:k==='shoot'?SH.find(o=>o.n.includes(ep)).n.slice():[ep]};ed.hidden=false;
 if(t==='date'){ec.m=dateOf(e,k).slice(0,7);drawCal(dateOf(e,k))}else{drawDv();ed.querySelector('input')?.focus({preventScroll:true})}
 placeEd()}
const LASTDAY=S+DAYS-1;
function drawCal(focus){const e=EP.find(x=>x.n===ec.ep),sel=dateOf(e,ec.k),[y,m]=ec.m.split('-').map(Number),a=D(ec.m+'-01'),n=new Date(Date.UTC(y,m,0)).getUTCDate(),t=ec.eps.join('·')+' '+LABEL(e,ec.k);
 ed.setAttribute('aria-label',t+' 날짜 고르기');
 ed.innerHTML=`<div class="edh"><b>${t}</b></div><div class="calh"><button type="button" data-m="-1" aria-label="이전 달"${a<=S?' disabled':''}>‹</button><span>${y}년 ${m}월</span><button type="button" data-m="1" aria-label="다음 달"${a+n>LASTDAY?' disabled':''}>›</button></div>
 <div class="cal">${[...W].map(w=>`<i>${w}</i>`).join('')}${Array.from({length:n},(_,i)=>{const q=a+i,d=iso(q),r=f(q).w==='일'||HOL.includes(d);
  return `<button type="button" data-d="${d}" class="${r?'r':''}${q===today?' td':''}"${i?'':` style="grid-column:${W.indexOf(f(q).w)+1}"`}${d===sel?' aria-current="date"':''}${q<S||q>LASTDAY?' disabled':''} aria-label="${full(d)}">${i+1}</button>`}).join('')}</div>`;
 if(focus)ed.querySelector(`[data-d="${focus}"]`)?.focus({preventScroll:true})}
function drawDv(){const e=EP.find(x=>x.n===ec.ep);ed.setAttribute('aria-label',ec.ep+' 전달 표시');
 ed.innerHTML=`<div class="edh"><b>${ec.ep} 전달</b></div>${stagesOf(e).map(k=>`<label class="dvl"><input type="checkbox" data-st="${k}"${dv(e,k)?' checked':''}${ec.busy?' disabled':''}><span>${LABEL(e,k)}</span><em>${md(e[k])}</em></label>`).join('')}`}
ed.onclick=ev=>{const b=ev.target.closest('button');if(!b||ec.t!=='date')return;
 if(b.dataset.m){const [y,m]=ec.m.split('-').map(Number);ec.m=new Date(Date.UTC(y,m-1+ +b.dataset.m,1)).toISOString().slice(0,7);drawCal();ed.querySelector(`[data-m="${b.dataset.m}"]:not(:disabled),[data-m]:not(:disabled)`)?.focus({preventScroll:true});return placeEd()}
 const {ep,k,eps}=ec,e=EP.find(x=>x.n===ep),d=b.dataset.d;
 if(d===dateOf(e,k))return closeEd(1);
 // 막대는 끝나는 날을 바꾼다. 시작일보다 앞을 고르면 그날 하루짜리가 된다
 const v={s:BARS.includes(k)?(e.from[k]>d?d:e.from[k]):null,d},old={};eps.forEach(n=>old[n]=(X[n]||{})[k]);
 closeEd();setX(eps,k,Object.fromEntries(eps.map(n=>[n,v])));saveDates(eps,k,v,old);
 [...document.querySelectorAll('[data-ed="date"]')].find(c=>c.dataset.ep===ep&&c.dataset.k===k&&c.offsetParent)?.focus({preventScroll:true})};
ed.onchange=async ev=>{const c=ev.target.closest('[data-st]');if(!c)return;const o=ec,stage=c.dataset.st,on=c.checked,e=EP.find(x=>x.n===o.ep);
 o.busy=true;ed.querySelectorAll('input').forEach(i=>i.disabled=true);
 await act('deliver',{ep:o.ep,stage,on},`${o.ep} ${LABEL(e,stage)} 전달 ${on?'완료':'취소'}`);
 o.busy=false;if(ec!==o)return;if(!ecell())return closeEd();drawDv();placeEd();ed.querySelector(`[data-st="${stage}"]`).focus({preventScroll:true})};
ed.onkeydown=ev=>{if(ev.key==='Escape')return closeEd(1);
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[ev.key],d=document.activeElement.dataset.d;if(!step||!d)return;
 ev.preventDefault();const q=clamp(D(d)+step,S,LASTDAY),n=iso(q);if(n.slice(0,7)!==ec.m){ec.m=n.slice(0,7);drawCal(n);placeEd()}else ed.querySelector(`[data-d="${n}"]`).focus({preventScroll:true})};
document.addEventListener('pointerdown',ev=>{if(!ed.contains(ev.target)&&!ev.target.closest('[data-ed]'))closeEd()});
addEventListener('scroll',ev=>{if(!ec||ev.target===ed)return;const c=ecell(),r=c&&c.getBoundingClientRect();if(!r||Math.abs(r.top-ec.y)+Math.abs(r.left-ec.x)>4)closeEd()},true);
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-ed]');if(!b)return;const {ed:t,ep,k=''}=b.dataset;
 if(ec&&ec.t===t&&ec.ep===ep&&ec.k===k)return closeEd(1);openEd(t,ep,k)});

// 보기 방식: 고른 것을 이 브라우저에 기억한다
let view='cal';try{if(localStorage.getItem('em24_view')==='table')view='table'}catch(e){}
function showView(){const c=view==='cal';box.hidden=!c;$('tbox').hidden=c;$('jump').hidden=!c;$('lg').hidden=!c;
 $('vw').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view))}
$('vw').onclick=e=>{const b=e.target.closest('button');if(!b)return;closePop();closeEd();view=b.dataset.v;try{localStorage.setItem('em24_view',view)}catch(x){}showView()};

// ───── 화면 전환 ─────
let tab=(location.hash||'').slice(1);if(!NAV.some(x=>x[0]===tab))tab='home';
let fbEp=null,fbForm=false,planSeen=false;
// 두 페이지 모두 로그인해야 보인다. 대시보드는 PD·PM만
function gate(){
 if(PAGE==='dash'){
  if(!me)return ['대시보드','',1];
  if(!mgr())return ['대시보드','PD·PM만 볼 수 있어요.',0];
 }else if(!me)return ['편집자 페이지','',1];
 return null;
}
function draw(){
 closePop();if(ec&&!ec.busy)closeEd();
 const g=gate();
 document.querySelectorAll('#nav button').forEach(b=>{b.setAttribute('aria-current',b.dataset.v===tab?'page':'false');
  b.hidden=!me||(b.dataset.v==='acct'&&!mgr());
  if(b.dataset.v==='fb'){const n=me?openFb().length:0;b.querySelector('i').textContent=n||''}});
 NAV.forEach(([k])=>$('v-'+k).hidden=!!g||k!==tab);
 $('gate').hidden=!g||checking;
 if(g)$('gate').innerHTML=`<h1>${g[0]}</h1>${g[1]?`<p>${g[1]}</p>`:''}<div class="row">${g[2]?'<button type="button" class="btn pri" data-login>로그인</button>':'<button type="button" class="btn" data-logout>다른 계정으로 로그인</button>'}${PAGE==='dash'?`<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="../editors/">편집자 페이지로</a>`:''}</div>`;
 $('who').innerHTML=checking?'':(me?`<div class="me"><b>${esc(me.name)}</b> ${mgr()?'PD·PM':'편집자'}</div>`:'')
  +(PAGE==='editor'?(mgr()?`<a href="../dashboard/">대시보드</a>`:''):`<a href="../editors/">편집자 페이지</a>`)
  +(me?'<button type="button" data-logout>로그아웃</button>':'<button type="button" data-login>로그인</button>');
 if(g)return;
 ({home:PAGE==='dash'?drawDash:drawMine,fb:drawFb,guide:drawGuide,files:drawFiles,acct:drawAcct,plan:()=>{if(!planSeen){planSeen=true;if(today>S+3)go(today-3)}}})[tab]();
}
function show(t){closeEd();tab=t;try{history.replaceState(null,'','#'+t)}catch(e){}draw();scrollTo(0,0)}
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.v)};
document.addEventListener('click',e=>{
 if(e.target.closest('[data-login]'))return login();
 if(e.target.closest('[data-logout]'))return logout();
 const g=e.target.closest('[data-go]');if(g){if(g.dataset.ep)fbEp=g.dataset.ep;show(g.dataset.go)}
});

// ───── 공통 계산 ─────
const mineEps=()=>me?EP.filter(e=>ROLES.some(([k])=>(A[e.n]||{})[k]===me.name)).map(e=>e.n):[];
const openFb=()=>{const m=mgr()?null:mineEps();return FB.filter(x=>!x.done_at&&(!m||m.includes(x.ep)))};
const stagesOf=e=>DSTAGE.filter(k=>e[k]);
const dv=(e,k)=>DV[e.n+'|'+k];
const lateOf=e=>stagesOf(e).filter(k=>D(e[k])<today&&!dv(e,k));
const nextOf=e=>stagesOf(e).find(k=>D(e[k])>=today&&!dv(e,k));
const mustBox=()=>!G.must.length?'':`<div class="callout red"><b>광고주가 특히 보는 것</b><ul>${G.must.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;

// ───── 대시보드: 현황 ─────
function drawDash(){
 $('v-home').innerHTML=`<h1>이마트24 시즌2 현황</h1>
 <h2>회차별 현황</h2>
 <div class="scroll"><table class="nt nw"><thead><tr><th>회차</th>${th('who','컷')}${th('who','후반')}${th('date','지금 단계')}${th('check','전달')}${th('fb','피드백')}${th('date','발행')}</tr></thead><tbody>
 ${EP.map((e,i)=>{const l=lateOf(e),n=nextOf(e),fb=FB.filter(x=>x.ep===e.n),op=fb.filter(x=>!x.done_at).length,st=stagesOf(e);
  // 촬영이 끝나고 종편(후반 마지막 차수)이 아직인, 진행 중인 회차만 연노랑으로 깐다
  const pre=D(e.shoot)>=today,fin=D(e.pub)<today||!!dv(e,st.filter(k=>k.startsWith('post')).pop());
  const now=pre?'촬영전':D(e.pub)<today?'<span class="dim">발행 완료</span>':l.length?`<span class="bad">${LABEL(e,l[0])} 늦음 (${md(e[l[0]])})</span>`:n?`${LABEL(e,n)} ${full(e[n])} <span class="dim">${dd(e[n])}</span>`:'<span class="dim">전달 끝, 발행 대기</span>';
  // 지금 단계 칸에서 고치는 날짜
  const nk=pre?'shoot':D(e.pub)<today?'':l[0]||n;
  return `<tr class="${pre||fin?'':'doing'}"><th><i class="tag c${i%3}"></i>${e.n}</th><td class="pc">${pick(e,'cut')}</td><td class="pc">${pick(e,'post')}</td><td class="ec">${nk?dcell(e,nk,now):`<span class="cel off">${now}</span>`}</td>
  <td class="ec"><button type="button" class="cel" data-ed="dv" data-ep="${e.n}" aria-haspopup="dialog" aria-expanded="false"><span class="dots" role="img" aria-label="전달 ${st.filter(k=>dv(e,k)).length}/${st.length}">${st.map(k=>`<i class="${dv(e,k)?'done':D(e[k])<today?'late':k===n?'cur':''}" title="${LABEL(e,k)} ${md(e[k])}${dv(e,k)?' 전달 완료':''}"></i>`).join('')}</span></button></td>
  <td class="ec"><button type="button" class="cel go" data-go="fb" data-ep="${e.n}">${fb.length?(op?`<b>${op}</b>건 남음 <span class="dim">/ ${fb.length}</span>`:`<span class="ok">${fb.length}건 모두 반영</span>`):'<span class="dim">없음</span>'}</button></td><td class="ec">${dcell(e,'pub',full(e.pub))}</td></tr>`}).join('')}
 </tbody></table></div>
 <div class="keyline"><span><span class="dots"><i class="done"></i></span>전달 완료</span><span><span class="dots"><i class="cur"></i></span>다음 마감</span><span><span class="dots"><i class="late"></i></span>마감 지남</span></div>`;
}

// ───── 편집자: 내 작업 ─────
let dvOpen=null;
function drawMine(){
 const eps=EP.filter(e=>mineEps().includes(e.n));
 $('v-home').innerHTML=`<h1>${esc(me.name)}님 작업</h1>${eps.length?'':'<p class="empty">아직 맡은 회차가 없어요.</p>'}
 ${mustBox()}
 ${eps.map(e=>{const a=A[e.n]||{},r=ROLES.filter(([k])=>a[k]===me.name).map(x=>x[1]).join('·'),fo=FB.filter(x=>x.ep===e.n&&!x.done_at).length,lk=LK.filter(x=>x.ep===e.n);
  return `<div class="job"><header><b>${e.n}</b><span class="tg">${r}</span><span class="sp">발행 ${full(e.pub)}${fo?` · <a href="#fb" data-go="fb" data-ep="${e.n}">피드백 ${fo}건</a>`:''}</span></header>
  ${stagesOf(e).map(k=>{const mineSt=a[roleOf(k)]===me.name||mgr(),v=dv(e,k),key=e.n+'|'+k,late=!v&&D(e[k])<today;
   return `<div class="st${v?' done':''}"><span><b>${LABEL(e,k)}</b></span><span>${full(e[k])}</span><span class="${late?'bad':'dim'}">${v?'':dd(e[k])}</span><div class="act">${
    v?`<span class="ok small">전달 완료 · ${esc(v.by_name)}</span>${v.url?`<a class="small" href="${esc(v.url)}" target="_blank" rel="noopener">링크</a>`:''}${mineSt?`<button type="button" class="btn sm txt" data-undo="${key}">취소</button>`:''}`
    :!mineSt?`<span class="dim small">${esc(a[roleOf(k)]||'미정')}</span>`
    :dvOpen===key?`<input placeholder="전달 링크 (없으면 비워두기)" aria-label="전달 링크" data-url="${key}"><button type="button" class="btn sm pri" data-send="${key}">확인</button>`
    :`<button type="button" class="btn sm" data-dv="${key}">전달 완료</button>`}</div></div>`}).join('')}
  ${lk.length?`<div class="st" style="grid-template-columns:96px 1fr"><span class="dim">자료</span><span>${lk.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a>`).join(' · ')}</span></div>`:''}
  </div>`}).join('')}`;
 const i=$('v-home').querySelector('[data-url]');if(i)i.focus();
}
$('v-home').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.dv){dvOpen=d.dv;drawMine()}
 else if(d.send){const [ep,stage]=d.send.split('|'),url=$('v-home').querySelector('[data-url]').value.trim();
  if(url&&!/^https?:\/\/\S+$/.test(url))return say('링크는 http로 시작하는 주소만 넣을 수 있어요',1);dvOpen=null;act('deliver',{ep,stage,on:true,url},`${ep} ${STAGE[stage]} 전달 완료로 표시했어요`)}
 else if(d.undo){const [ep,stage]=d.undo.split('|');act('deliver',{ep,stage,on:false},'전달 표시를 취소했어요')}});
$('v-home').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.url&&!e.isComposing)$('v-home').querySelector('[data-send]').click()});

// ───── 피드백 ─────
let delArm=null;
function drawFb(){
 const m=mineEps(),hasMine=!mgr()&&m.length;
 if(fbEp===null)fbEp=hasMine?'mine':'open';
 const cnt=n=>FB.filter(x=>x.ep===n&&!x.done_at).length;
 const list=fbEp==='open'?FB.filter(x=>!x.done_at):fbEp==='mine'?FB.filter(x=>m.includes(x.ep)):FB.filter(x=>x.ep===fbEp);
 const groups=[];EP.forEach(e=>Object.keys(FSTAGE).forEach(k=>{const it=list.filter(x=>x.ep===e.n&&x.stage===k);if(it.length)groups.push({e,k,it})}));
 const pre=EP.some(e=>e.n===fbEp)?fbEp:'';
 $('v-fb').innerHTML=`<h1>피드백</h1>
 ${mgr()?(fbForm?`<form class="form" id="fbf"><div class="cols">
  <label class="field">회차<select name="ep">${EP.map(e=>`<option${e.n===pre?' selected':''}>${e.n}</option>`).join('')}</select></label>
  <label class="field">차수<select name="stage">${Object.entries(FSTAGE).map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select></label>
  <label class="field">누구 피드백<select name="src">${Object.keys(SRC).map(s=>`<option>${s}</option>`).join('')}</select></label></div>
  <label class="field">내용 (한 줄에 하나씩. 줄 앞에 03:25처럼 타임코드를 쓰면 따로 표시돼요)<textarea name="body" required placeholder="03:25 제품명 자막 띄어쓰기 수정&#10;07:10 BGM 볼륨 조금 낮추기"></textarea></label>
  <div class="row"><button type="button" class="btn" data-fbform="0">취소</button><button class="btn pri">올리기</button></div></form>`
  :'<button type="button" class="btn pri" data-fbform="1">피드백 올리기</button>'):''}
 <div class="pills" role="group" aria-label="회차 고르기">${hasMine?`<button type="button" data-f="mine" aria-pressed="${fbEp==='mine'}">내 회차</button>`:''}<button type="button" data-f="open" aria-pressed="${fbEp==='open'}">안 끝난 것<i>${FB.filter(x=>!x.done_at).length||''}</i></button>${EP.map(e=>`<button type="button" data-f="${e.n}" aria-pressed="${fbEp===e.n}">${e.n}<i>${cnt(e.n)||''}</i></button>`).join('')}</div>
 ${groups.length?groups.map(({e,k,it})=>`<div class="fbg"><h3>${e.n} ${FSTAGE[k]} <small>${it.filter(x=>!x.done_at).length?it.filter(x=>!x.done_at).length+'건 남음':'모두 반영'} · ${ptag((A[e.n]||{})[k==='short'?'post':roleOf(k)])}</small></h3>
  ${it.sort((a,b)=>b.pin-a.pin||a.id-b.id).map(x=>`<div class="fb${x.done_at?' done':''}${x.pin&&!x.done_at?' pin':''}"><input type="checkbox" data-done="${x.id}" ${x.done_at?'checked':''} aria-label="반영 완료">
   <div class="tx"><span>${x.tc?`<code>${esc(x.tc)}</code>`:''}${x.pin?'<b class="star">중요 </b>':''}${esc(x.body)}</span><span class="meta"><span class="tg ${SRC[x.src]||'s-in'}" style="height:18px;font-size:12px">${esc(x.src)}</span> ${esc(x.author)} · ${md(x.created_at.slice(0,10))}${x.done_at?` · ${esc(x.done_by)} 반영`:''}</span></div>
   <div class="ops">${mgr()?`<button type="button" class="btn sm txt" data-pin="${x.id}" aria-pressed="${!!x.pin}">${x.pin?'중요 해제':'중요'}</button><button type="button" class="btn sm txt warn" data-del="${x.id}">${delArm===x.id?'정말 지우기':'지우기'}</button>`:''}</div></div>`).join('')}</div>`).join('')
  :`<p class="empty">${fbEp==='open'?'안 끝난 피드백이 없어요.':fbEp==='mine'?'맡은 회차에 올라온 피드백이 아직 없어요.':'이 회차에 올라온 피드백이 아직 없어요.'}</p>`}`;
}
const TC=/^\s*[\[(]?(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[-~–]\s*\d{1,2}:\d{2}(?::\d{2})?)?)[\])]?[\s.:,-]*(.+)$/;
$('v-fb').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.fbform){fbForm=d.fbform==='1';drawFb();if(fbForm)$('fbf').body.focus()}
 else if(d.f){fbEp=d.f;drawFb()}
 else if(d.pin){const x=FB.find(v=>v.id==d.pin);act('fb_pin',{id:x.id,pin:!x.pin},x.pin?'중요 표시를 뺐어요':'중요로 표시했어요')}
 else if(d.del){if(delArm!=d.del){delArm=+d.del;drawFb();setTimeout(()=>{if(delArm==d.del){delArm=null;if(tab==='fb')drawFb()}},4000);return}delArm=null;act('fb_del',{id:+d.del},'지웠어요')}});
$('v-fb').addEventListener('change',e=>{const c=e.target.closest('[data-done]');if(c)act('fb_done',{id:+c.dataset.done,done:c.checked},c.checked?'반영 완료로 표시했어요':'다시 열었어요')});
$('v-fb').addEventListener('submit',async e=>{e.preventDefault();const fm=e.target,items=fm.body.value.split('\n').map(s=>s.trim()).filter(Boolean).map(s=>{const m=TC.exec(s);return m?{tc:m[1].replace(/\s+/g,''),body:m[2]}:{body:s.replace(/^[-•*]\s*/,'')}});
 if(!items.length)return;const ep=fm.ep.value;
 if(await act('fb_add',{ep,stage:fm.stage.value,src:fm.src.value,items},`${ep} 피드백 ${items.length}건 올렸어요`)){fbForm=false;fbEp=ep;drawFb()}});

// ───── 편집 가이드 ─────
// 허용한 태그만 남긴다. 저장할 때, 받아올 때, 붙여넣을 때 모두 거친다
const TAGS='P H3 UL OL LI B A BR TABLE THEAD TBODY TR TH TD'.split(' '),CLS=['bl','ck','nt','star','dim','small'];
function cleanHtml(html){
 const src=new DOMParser().parseFromString(String(html??''),'text/html').body,out=document.createElement('div');
 const walk=(from,to)=>from.childNodes.forEach(n=>{
  if(n.nodeType===3)return void to.append(n.data.replace(/\u00a0/g,' '));
  if(n.nodeType!==1||/^(SCRIPT|STYLE|TEMPLATE|IFRAME|OBJECT|SVG|MATH|NOSCRIPT|TITLE|TEXTAREA|SELECT)$/i.test(n.tagName))return;
  let t={STRONG:'B',DIV:'P',H1:'H3',H2:'H3',H4:'H3'}[n.tagName]||n.tagName;
  // 문단 안에 목록이나 문단이 들어 있으면 겉 문단은 벗긴다. 칸과 목록 안의 문단도 벗긴다
  if(t==='P'&&(n.querySelector('p,div,ul,ol,table,h1,h2,h3,h4')||to.closest('li,td,th,p,h3')))t='';
  if(t==='B'&&/^(normal|400)$/.test(n.style.fontWeight))t='';
  if(!TAGS.includes(t)){walk(n,to);return}
  const e=document.createElement(t);
  n.classList.forEach(c=>CLS.includes(c)&&e.classList.add(c));
  if((t==='UL'||t==='OL')&&!e.classList.contains('ck'))e.className='bl';
  if(t==='TABLE')e.className='nt';
  if(t==='A'){const u=n.getAttribute('href')||'';if(!/^https?:\/\/\S+$/i.test(u)){walk(n,to);return}e.href=u;e.target='_blank';e.rel='noopener'}
  walk(n,e);if(t!=='BR'&&!/^T[HD]$/.test(t)&&!e.textContent.trim())return;to.append(e)});
 walk(src,out);return out.innerHTML.trim();
}
// 서버에서 받은 가이드. 고치는 중인 화면은 건드리지 않는다
let gEd=null,gRev=null;
function setGuide(g){const l=a=>(a||[]).map(cleanHtml);g=g||{rev:0};
 G={rev:g.rev,must:l(g.must),concept:l(g.concept),sections:(g.sections||[]).map(s=>({t:s.t,open:!!s.open,h:cleanHtml(s.h)}))}}
// 체크 목록은 보는 화면에서만 체크박스를 붙인다
function withChecks(h){const d=document.createElement('div');d.innerHTML=h;
 d.querySelectorAll('ul.ck>li').forEach(li=>{const w=document.createElement('label'),i=document.createElement('input'),sp=document.createElement('span');i.type='checkbox';sp.append(...li.childNodes);w.append(i,sp);li.append(w)});return d.innerHTML}
const lis=a=>`<ul class="bl">${(a.length?a:['<br>']).map(x=>`<li>${x}</li>`).join('')}</ul>`;
const secEd=s=>`<div class="gsec" data-open="${s.open?1:''}"><div class="gsh"><input value="${esc(s.t)}" maxlength="100" placeholder="제목" aria-label="제목"><button type="button" class="btn sm txt" data-g="up" aria-label="위로">↑</button><button type="button" class="btn sm txt" data-g="down" aria-label="아래로">↓</button><button type="button" class="btn sm txt warn" data-g="rm">지우기</button></div><div class="ge" contenteditable="true" role="textbox" aria-multiline="true" aria-label="내용">${s.h||'<p><br></p>'}</div></div>`;
function drawGuide(){
 if(gEd||gRev===G.rev+'|'+mgr())return;gRev=G.rev+'|'+mgr();
 $('v-guide').innerHTML=`<div class="gtop"><h1>편집 가이드</h1>${mgr()&&G.rev?'<button type="button" class="btn" data-g="edit">수정</button>':''}</div>
 ${mustBox()}
 ${G.concept.length?`<div class="callout"><b>시즌2 컨셉</b><ul>${G.concept.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}
 <h2>가이드</h2>${G.sections.map(s=>`<details class="tg2"${s.open?' open':''}><summary>${esc(s.t)}</summary><div>${withChecks(s.h)}</div></details>`).join('')}`;
}
function editGuide(){
 gEd={rev:G.rev,dirty:false};gRev=null;
 const tb=[['b','굵게'],['h','소제목'],['ul','글머리'],['ck','체크'],['a','링크'],['row','표 줄 추가'],['rdel','표 줄 삭제']];
 $('v-guide').innerHTML=`<div class="gtop"><h1>편집 가이드</h1></div>
 <div class="gbar" role="toolbar" aria-label="편집 도구">${tb.map(([k,t])=>`<button type="button" class="btn sm txt" data-g="${k}">${t}</button>`).join('')}<span class="sp"></span><button type="button" class="btn sm" data-g="cancel">취소</button><button type="button" class="btn sm pri" data-g="save">저장</button></div>
 <div class="callout red"><b>광고주가 특히 보는 것</b><div class="ge" contenteditable="true" role="textbox" aria-multiline="true" aria-label="광고주가 특히 보는 것" id="gmust">${lis(G.must)}</div></div>
 <div class="callout"><b>시즌2 컨셉</b><div class="ge" contenteditable="true" role="textbox" aria-multiline="true" aria-label="시즌2 컨셉" id="gcon">${lis(G.concept)}</div></div>
 <h2>가이드</h2><div id="gsecs">${G.sections.map(secEd).join('')}</div><button type="button" class="btn" data-g="add">+ 항목 추가</button>`;
 try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(e){}
 scrollTo(0,0);
}
// 목록 칸: 목록에서 빠져나온 문단도 한 줄로 친다
function lines(el){const d=document.createElement('div'),r=[];d.innerHTML=cleanHtml(el.innerHTML);let run='';
 const flush=()=>{if(run.trim())r.push(run.trim());run=''};
 d.childNodes.forEach(n=>{const t=n.nodeName;if(t==='UL'||t==='OL'){flush();[...n.children].forEach(li=>li.textContent.trim()&&r.push(li.innerHTML.trim()))}
  else if(t==='P'||t==='H3'){flush();r.push(n.innerHTML.trim())}else if(t==='BR')flush();else if(t==='TABLE'){flush();n.querySelectorAll('tr').forEach(x=>{const v=[...x.cells].map(c=>c.innerHTML).join(' ').trim();if(v)r.push(v)})}else run+=n.outerHTML??esc(n.data)});
 flush();return r}
const caret=()=>{const s=getSelection(),n=s.rangeCount?s.anchorNode:null,e=n&&(n.nodeType===1?n:n.parentElement);return e&&e.closest('#v-guide .ge')?e:null};
async function saveGuide(b){
 const secs=[...$('gsecs').children].map(x=>({t:x.querySelector('input').value.trim(),open:!!x.dataset.open,h:cleanHtml(x.querySelector('.ge').innerHTML)})).filter(s=>s.t||s.h);
 const no=secs.findIndex(s=>!s.t);if(no>=0){say('제목이 비어 있어요',1);[...$('gsecs').querySelectorAll('input')].find(i=>!i.value.trim())?.focus();return}
 const ge=$('v-guide').querySelectorAll('.ge,.gsh input');
 const lock=on=>{b.disabled=on;ge.forEach(x=>x.matches('input')?x.disabled=on:x.contentEditable=String(!on))};
 lock(true);say('저장 중');
 try{const j=await call('guide_save',{rev:gEd.rev,must:lines($('gmust')),concept:lines($('gcon')),sections:secs});gEd=null;setGuide(j.guide);draw();say('저장했어요')}
 catch(e){lock(false);fail(e);if(e.status===409)session()}// 취소하면 새로 저장된 내용이 보이게 받아 둔다
}
$('v-guide').addEventListener('mousedown',e=>{if(e.target.closest('.gbar button'))e.preventDefault()});// 누를 때 글자 선택이 풀리지 않게
$('v-guide').addEventListener('input',()=>{if(gEd)gEd.dirty=true});
$('v-guide').addEventListener('paste',e=>{if(!e.target.closest('.ge'))return;e.preventDefault();
 const h=e.clipboardData.getData('text/html'),t=e.clipboardData.getData('text/plain'),c=h&&cleanHtml(h);
 c?document.execCommand('insertHTML',false,c):document.execCommand('insertText',false,t)});
$('v-guide').addEventListener('drop',e=>{if(e.target.closest('.ge'))e.preventDefault()});
$('v-guide').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b){if(gEd&&e.target.closest('.ge a'))e.preventDefault();return}
 const g=b.dataset.g,sec=b.closest('.gsec'),x=caret(),cmd=(c,v)=>document.execCommand(c,false,v);
 if(g==='edit')return editGuide();
 if(!gEd)return;
 if(g==='save')return saveGuide(b);
 if(g==='cancel'){if(gEd.dirty&&!b.dataset.arm){b.dataset.arm=1;b.textContent='정말 취소';setTimeout(()=>{delete b.dataset.arm;b.textContent='취소'},4000);return}gEd=null;return drawGuide()}
 if(g==='add'){$('gsecs').insertAdjacentHTML('beforeend',secEd({t:'',h:''}));$('gsecs').lastElementChild.querySelector('input').focus();gEd.dirty=true;return}
 if(sec){if(g==='up')sec.previousElementSibling?.before(sec);if(g==='down')sec.nextElementSibling?.after(sec);if(g==='rm')sec.remove();gEd.dirty=true;return}
 if(!x)return say('고칠 글을 먼저 눌러 주세요',1);
 gEd.dirty=true;
 if(g==='b')cmd('bold');
 if(g==='h')cmd('formatBlock',x.closest('h3')?'p':'h3');
 if(g==='ul'||g==='ck'){const u=x.closest('ul');
  if(u&&u.classList.contains('ck')!==(g==='ck'))u.className=g==='ck'?'ck':'bl';
  else{cmd('insertUnorderedList');const n=caret()?.closest('ul');if(n)n.className=g==='ck'?'ck':'bl'}}
 if(g==='a'){const a=x.closest('a');if(a){a.replaceWith(...a.childNodes);return}
  const s=getSelection();if(s.isCollapsed)return say('링크 걸 글자를 먼저 선택해 주세요',1);
  if(b.parentElement.querySelector('.gurl'))return;
  const r=s.getRangeAt(0).cloneRange(),i=document.createElement('input');i.className='gurl';i.placeholder='https:// 주소 쓰고 Enter';i.setAttribute('aria-label','링크 주소');b.after(i);i.focus();
  const back=()=>{i.onblur=null;i.remove();s.removeAllRanges();s.addRange(r)};
  i.onblur=()=>i.remove();
  i.onkeydown=ev=>{if(ev.isComposing)return;if(ev.key==='Escape')back();if(ev.key!=='Enter')return;ev.preventDefault();const u=i.value.trim();if(!/^https?:\/\/\S+$/i.test(u))return say('http로 시작하는 주소를 넣어 주세요',1);back();r.startContainer.parentElement.closest('.ge')?.focus({preventScroll:true});s.removeAllRanges();s.addRange(r);cmd('createLink',u)}}
 if(g==='row'||g==='rdel'){const tr=x.closest('tr');if(!tr)return say('표 안을 먼저 눌러 주세요',1);
  if(g==='rdel'){const t=tr.closest('table');tr.remove();if(!t.rows.length)t.remove();return}
  const n=tr.cloneNode(true);[...n.cells].forEach(c=>c.innerHTML='<br>');tr.after(n);getSelection().collapse(n.cells[0],0)}
});
// 표 칸에서 Enter는 줄바꿈
$('v-guide').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey&&caret()?.closest('td,th')&&e.target.closest('.ge')){e.preventDefault();document.execCommand('insertLineBreak')}});
addEventListener('beforeunload',e=>{if(gEd&&gEd.dirty)e.preventDefault()});

// ───── 자료 ─────
function drawFiles(){
 const row=x=>`<div class="lk"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a>${x.id&&mgr()?`<button type="button" class="btn sm txt warn sp" data-ldel="${x.id}">지우기</button>`:''}</div>`;
 const com=LK.filter(x=>x.ep==='공통'),by=EP.map(e=>[e.n,LK.filter(x=>x.ep===e.n)]).filter(x=>x[1].length);
 $('v-files').innerHTML=`<h1>자료</h1>
 ${mgr()?`<form class="form" id="lkf"><div class="cols two"><label class="field">어디에<select name="ep"><option>공통</option>${EP.map(e=>`<option>${e.n}</option>`).join('')}</select></label>
  <label class="field">이름<input name="label" required maxlength="60" placeholder="예: 3화 기획안, 디자인 소스 폴더"></label></div>
  <label class="field">주소<input name="url" required type="url" placeholder="https://"></label><div class="row"><button class="btn pri">링크 추가</button></div></form>`:''}
 <h2>공통</h2><div>${[...com,...FILES].map(row).join('')}</div>
 <h2>회차별</h2>${by.length?by.map(([n,l])=>`<h3>${n}</h3><div>${l.map(row).join('')}</div>`).join(''):'<p class="empty">아직 올라온 회차 자료가 없어요.</p>'}`;
}
$('v-files').addEventListener('submit',async e=>{e.preventDefault();const fm=e.target;if(await act('link_add',{ep:fm.ep.value,label:fm.label.value.trim(),url:fm.url.value.trim()},'링크를 추가했어요'))drawFiles()});
$('v-files').addEventListener('click',e=>{const b=e.target.closest('[data-ldel]');if(b)act('link_del',{id:+b.dataset.ldel},'링크를 지웠어요')});

// ───── 계정 (PD·PM) ─────
let acDel=null;
function drawAcct(){
 $('v-acct').innerHTML=`<h1>편집자 계정</h1>
 <form class="form" id="acf"><div class="cols two"><label class="field">이름 (일정표 담당자 이름과 똑같이)<input name="name" required maxlength="20" autocomplete="off" list="acn"><datalist id="acn">${(people||[]).filter(n=>!AC.some(a=>a.name===n)).map(n=>`<option value="${esc(n)}">`).join('')}</datalist></label>
  <label class="field">비밀번호 (4자 이상)<input name="password" type="password" required minlength="4" maxlength="100" autocomplete="new-password"></label></div>
  <div class="row"><button class="btn pri">계정 만들기</button></div></form>
 <h2>만든 계정</h2>${AC.length?`<table class="nt"><thead><tr><th>이름</th><th>만든 날</th><th>맡은 회차</th><th></th></tr></thead><tbody>${AC.map(a=>`<tr><th>${ptag(a.name)}</th><td>${md(a.created_at.slice(0,10))}</td><td>${EP.filter(e=>ROLES.some(([k])=>(A[e.n]||{})[k]===a.name)).map(e=>e.n).join(', ')||'<span class="dim">없음</span>'}</td>
  <td style="white-space:nowrap">${acDel===a.id?`<input type="password" placeholder="새 비밀번호" aria-label="${esc(a.name)} 새 비밀번호" minlength="4" autocomplete="new-password" data-npw="${a.id}" style="height:28px;border:1px solid #37352f33;border-radius:6px;padding:0 8px;width:140px"> <button type="button" class="btn sm" data-setpw="${a.id}">바꾸기</button>`:`<button type="button" class="btn sm txt" data-pw="${a.id}">비밀번호 바꾸기</button>`}<button type="button" class="btn sm txt warn" data-adel="${a.id}">${delArm==='a'+a.id?'정말 지우기':'지우기'}</button></td></tr>`).join('')}</tbody></table>`:'<p class="empty">아직 만든 계정이 없어요.</p>'}`;
}
if(PAGE==='dash')$('v-acct').addEventListener('submit',async e=>{e.preventDefault();const fm=e.target,name=fm.name.value.trim();if(await act('acct_add',{name,password:fm.password.value},`${name} 계정을 만들었어요`))drawAcct()});
if(PAGE==='dash')$('v-acct').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.pw){acDel=+d.pw;drawAcct();$('v-acct').querySelector('[data-npw]').focus()}
 else if(d.setpw){const v=$('v-acct').querySelector('[data-npw]').value;if(v.length<4)return say('비밀번호는 4자 이상이에요',1);acDel=null;act('acct_pw',{id:+d.setpw,password:v},'비밀번호를 바꿨어요')}
 else if(d.adel){const k='a'+d.adel;if(delArm!==k){delArm=k;drawAcct();setTimeout(()=>{if(delArm===k){delArm=null;if(tab==='acct')drawAcct()}},4000);return}delArm=null;act('acct_del',{id:+d.adel},'계정을 지웠어요')}});

// ───── 시작 ─────
showView();draw();
// 입력 중이면 화면을 다시 그리지 않는다
const typing=()=>{const a=document.activeElement;return a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)};
session();
// 다른 사람이 바꾼 내용은 이 탭으로 돌아올 때 다시 받아온다
document.addEventListener('visibilitychange',()=>{if(document.hidden||typing())return;if(tok)session()});
})();
