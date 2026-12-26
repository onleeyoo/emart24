// 이마트24 시즌2: 대시보드(/dashboard)와 편집자 페이지(/editors)가 같이 쓰는 코드
(()=>{
const PAGE=document.body.dataset.page==='editor'?'editor':'dash';
const $=i=>document.getElementById(i);
// 편집 가이드. 내용은 서버(emart24_guide)에 있고 로그인하면 받아온다. 고치는 건 편집 가이드 화면에서 한다
let G={rev:0,sections:[]};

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
const STAGE={give:'촬영본 전달',cut1:'컷편 1차',cut2:'컷편 2차',post1:'후반 1차',post2:'후반 2차',post3:'후반 3차',sdraft:'숏폼 1차',clip:'숏폼 구간제안',thumb:'썸네일'};
const BARS=['cut1','cut2','post1','post2','post3'];
// 편집자가 넘기는 단계(전달 체크 대상)와 피드백을 받는 차수
const DSTAGE=['cut1','cut2','post1','post2','post3','sdraft'];
const FSTAGE={cut1:'컷편 1차',cut2:'컷편 2차',post1:'후반 1차',post2:'후반 2차',post3:'후반 3차',short:'숏폼 1차',short2:'숏폼 2차'};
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

// 숏폼 구간제안과 썸네일은 대시보드에서만 보인다
const DASHONLY=PAGE==='dash'?['clip','thumb']:[];

// ───── 화면 틀 ─────
// 표 머리글과 왼쪽 메뉴 아이콘
const IC={dir:'<path d="M1.75 12.25v-8.5a1 1 0 0 1 1-1h3.5l1.5 1.75h5.5a1 1 0 0 1 1 1v6.75a1 1 0 0 1-1 1H2.75a1 1 0 0 1-1-1z"/>',st:'<circle cx="8" cy="8" r="5.75"/><path d="M5.5 8.25l1.75 1.75 3.25-3.5"/>',who:'<circle cx="8" cy="5" r="2.75"/><path d="M2.75 13.5c.5-2.75 2.5-4.25 5.25-4.25s4.75 1.5 5.25 4.25"/>',date:'<rect x="2.25" y="3.25" width="11.5" height="10.5" rx="1.5"/><path d="M2.25 6.75h11.5M5.25 1.75v3M10.75 1.75v3"/>',fb:'<path d="M2.25 3.25h11.5v8H7.5l-3 2.5v-2.5H2.25z"/>',
 guide:'<path d="M8 4c-1.5-1-3.5-1.25-6-1.25v9.5c2.5 0 4.5.25 6 1.25 1.5-1 3.5-1.25 6-1.25v-9.5C11.5 2.75 9.5 3 8 4zM8 4v9.5"/>',files:'<path d="M2.75 6v6.25a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1V6M1.75 2.75h12.5V6H1.75zM6.25 8.75h3.5"/>',
 sheet:'<rect x="2.25" y="2.25" width="11.5" height="11.5" rx="1.5"/><path d="M2.25 6.25h11.5M2.25 10h11.5M6.5 6.25v7.5"/>',edit:'<path d="M10.75 2.75l2.5 2.5-7.75 7.75-3.25.75.75-3.25zM9 4.5L11.5 7"/>',dash:'<path d="M2.25 2.25h4.5v4.5h-4.5zM9.25 2.25h4.5v4.5h-4.5zM2.25 9.25h4.5v4.5h-4.5zM9.25 9.25h4.5v4.5h-4.5z"/>',
 out:'<path d="M6.25 13.75h-3a1 1 0 0 1-1-1v-9.5a1 1 0 0 1 1-1h3M10.5 11.25L13.75 8 10.5 4.75M13.5 8H6.25"/>',in:'<path d="M9.75 2.25h3a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1h-3M6.5 11.25L9.75 8 6.5 4.75M9.5 8H2.25"/>'};
Object.assign(IC,{cam:'<rect x="1.75" y="4" width="8.5" height="8" rx="1.5"/><path d="m10.25 7 4-2.25v6.5l-4-2.25"/>',
 cut:'<circle cx="4" cy="4.25" r="1.75"/><circle cx="4" cy="11.75" r="1.75"/><path d="m5.5 5.2 8 5.8M5.5 10.8l8-5.8"/>',
 biz:'<rect x="2" y="5" width="12" height="8.25" rx="1.25"/><path d="M5.75 5V3.75a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1V5M2 8.75h12"/>',
 talk:'<path d="M2.25 3.25h11.5v8H7.5l-3 2.5v-2.5H2.25zM5 6.25h6M5 8.5h4"/>'});
const ico=k=>`<svg viewBox="0 0 16 16" aria-hidden="true">${IC[k]}</svg>`;
const th=(k,t)=>`<th><span class="hd">${ico(k)}${t}</span></th>`;
const NAV=PAGE==='dash'?[['plan','일정'],['fb','피드백'],['guide','편집 가이드'],['files','자료'],['acct','계정']]
 :[['plan','일정'],['fb','피드백'],['guide','편집 가이드'],['files','자료']];
const PLAN=PAGE==='dash'?'제작 일정':'내 일정';
// 계정 화면은 메뉴에 없고 /dashboard/#acct 주소로만 연다
$('nav').innerHTML=NAV.filter(([k])=>k!=='acct').map(([k,t])=>`<button type="button" data-v="${k}">${ico(k==='plan'?'date':k)}${t}</button>`).join('');
$('main').innerHTML=`<section id="gate" class="gate" hidden></section>
${NAV.map(([k])=>`<section id="v-${k}" class="view${k==='plan'?' wide':''}" hidden></section>`).join('')}
<p class="msg" id="msg" role="status"></p>
<dialog id="dlg" aria-labelledby="dlgt"><form id="lf"><h2 id="dlgt">로그인</h2><label>이름<input id="em" autocomplete="username" required></label><label>비밀번호<input type="password" id="pw" autocomplete="current-password" required></label>
<p class="msg bad" id="lmsg" role="alert"></p><div class="row"><button type="button" class="btn" id="lno">취소</button><button class="btn pri">로그인</button></div></form></dialog>`;
$('v-plan').innerHTML=`<h1>${PLAN}</h1>
<p class="empty" id="pnone" hidden>아직 맡은 회차가 없어요.</p>
<div class="bartop"><span class="vw" id="vw" role="group" aria-label="보기 방식"><button type="button" data-v="table">표로 보기</button><button type="button" data-v="cal">달력으로 보기</button></span><span id="jump"></span></div>
<div class="box" id="tbox" hidden tabindex="0" aria-label="전체 일정표"><table><thead><tr><th>회차</th>${th('st','상태')}${['컷','후반','PM'].map(t=>th('who',t)).join('')}${th('fb','피드백')}${['촬영','촬영본 전달','컷편 1차','컷편 2차','후반 1차','후반 2차','후반 3차',...DASHONLY.map(k=>STAGE[k]),'숏폼 1차','롱폼 발행','숏폼 발행 1','숏폼 발행 2'].map(t=>th('date',t)).join('')}</tr></thead><tbody id="tb"></tbody></table></div>
<div class="box gantt" tabindex="0" aria-label="제작 타임라인"><div class="g" id="g"></div></div>
<div class="legend" id="lg"><span><i style="background:#a3d6d6"></i>1차까지</span><span><i style="background:#dff1f1"></i>2·3차까지</span><span><i style="background:#37352f"></i>촬영·발행</span><span><i style="box-shadow:inset 0 0 0 1.5px #37352f"></i>숏폼 발행</span><span><i style="background:#fdebec"></i>공휴일</span><span><i style="border:1.5px dashed #37352f"></i>예상 촬영일</span>${DASHONLY.length?'<span><i style="border-radius:50%;background:#37352f"></i>숏폼 구간제안</span><span><i style="box-shadow:inset 0 0 0 1.5px #37352f"></i>썸네일</span>':''}</div>
<div class="legend"><span>시사: 1차 내부시사, 2차 대행사, 3차 클라이언트</span></div>`;

// ───── 상태 ─────
let A={};const ROLES=[['cut','컷'],['post','후반'],['master','PM']];
let canEdit=false;
let me=null,people=null,cur=null,FB=[],LK=[],AS=[],FD={},DV={},ST={},AC=[],loaded=false; // AS: 자료 탭의 공용 자료. FD: 회차별 드라이브 폴더 주소. 회차 페이지와 피드백 화면 위쪽에 보인다
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), who=(e,k)=>esc((A[e.n]||{})[k]);
const mgr=()=>!!me&&me.role==='manager';
// 고치기는 대시보드에서만. 편집자 페이지는 PD·PM이 열어도 보기 전용이다
const canW=()=>PAGE==='dash'&&mgr();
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

// ───── 진행 상태 ─────
// 회차 페이지에는 피드백 차수 말고 기획안(plan)과 소스(src)도 있다. 그 안의 체크는 피드백으로 세지 않는다
const DOCS={plan:'기획안',splan:'숏폼 기획안',src:'소스'};
// 반영할 피드백 줄. 체크리스트와 글 모두 편집자가 줄마다 반영 체크를 한다
const item=x=>(x.kind==='todo'||x.kind==='text')&&!DOCS[x.stage];
const todos=()=>FB.filter(x=>item(x)&&x.body.trim());
// 내용이 있는 줄. 글이나 사진만 있어도 피드백이 올라온 것으로 본다. 제목은 빈 양식에도 있어서 세지 않는다
const real=x=>x.kind==='img'||x.kind==='file'?!!x.img:x.kind!=='h'&&!!x.body.trim();
const wrote=(ep,k)=>FB.some(x=>x.ep===ep&&x.stage===k&&real(x));
const stagesOf=e=>DSTAGE.filter(k=>e[k]);
const dv=(e,k)=>DV[e.n+'|'+k];
const nextOf=e=>stagesOf(e).find(k=>D(e[k])>=today&&!got(e,k));
// 앞에서 뒤로 가는 순서. 막대 단계는 '완료'(cut1)와 '피드백 중'(cut1f) 두 가지다
const STS=['pre','shot','give',...BARS.flatMap(k=>[k,k+'f']),'pub'], rank=k=>STS.indexOf(k);
const stsOf=e=>STS.filter(k=>{const b=k.replace(/f$/,'');return !BARS.includes(b)||e[b]});
const stName=(e,k)=>({pre:'촬영전',shot:'촬영 완료',give:'촬영본 전달완료',pub:'발행 완료'})[k]||LABEL(e,k.replace(/f$/,''))+(k.endsWith('f')?' 피드백 중':' 완료');
// 자동 상태: 촬영·발행은 날짜로, 그 사이는 전달 체크와 피드백으로 정한다. 피드백이 올라온 차수는 전달된 것으로 본다
function autoSt(e){
 if(D(e.pub)<today)return 'pub';
 // 일정에 없는 후반 차수의 피드백은 그 회차의 후반 단계로 친다
 const pk=BARS.filter(k=>k.startsWith('post')&&e[k]).pop(),fb=FB.filter(x=>x.ep===e.n&&real(x)).map(x=>x.stage.startsWith('post')&&!e[x.stage]?{...x,stage:pk}:x),k=BARS.filter(k=>e[k]&&(dv(e,k)||fb.some(x=>x.stage===k))).pop();
 // 줄을 다 반영하면 완료, 사진만 있으면 다음 차수로 넘어갈 때까지 피드백 중
 if(k){const l=fb.filter(x=>x.stage===k),t=l.filter(item);return l.length&&(!t.length||t.some(x=>!x.done_at))?k+'f':k}
 return D(e.shoot)>=today?'pre':D(e.give)>today?'shot':'give'}
// 직접 고른 상태는 작업이 그보다 더 나아가면 풀리고 다시 자동으로 돌아간다
const handSt=e=>{const x=ST[e.n];return x&&stsOf(e).includes(x.st)&&rank(autoSt(e))<=Math.max(rank(x.st),rank(x.base))?x.st:''};
const stOf=e=>handSt(e)||autoSt(e);
// 끝난 단계: 편집자가 전달했거나, 회차 상태가 이미 그 단계까지 왔다
const got=(e,k)=>!!dv(e,k)||(BARS.includes(k)&&rank(stOf(e))>=rank(k));
// 촬영이 끝나고 후반 마지막 차수가 아직인 회차
const doing=e=>{const k=stOf(e);return k!=='pre'&&k!=='pub'&&k!==BARS.filter(b=>e[b]).pop()};
const stTag=(e,k)=>`<span class="stt ${k==='pre'||k==='pub'?'t0':k==='shot'||k==='give'?'t1':k.endsWith('f')?'t3':'t2'}">${stName(e,k)}</span>`;
const stBtn=(e,cls)=>PAGE==='dash'?`<button type="button" class="${cls}" data-ed="st" data-ep="${e.n}" aria-haspopup="dialog" aria-expanded="false" aria-label="${e.n} 상태 바꾸기: ${stName(e,stOf(e))}">${stTag(e,stOf(e))}</button>`:`<span class="${cls} off">${stTag(e,stOf(e))}</span>`;

// 화면에 보일 회차. 편집자 페이지에서는 일정, 피드백, 회차 페이지 모두 로그인한 사람이 컷이나 후반을 맡은 회차만
const planEps=()=>PAGE==='dash'?EP:EP.filter(e=>me&&['cut','post'].some(k=>(A[e.n]||{})[k]===me.name));

// ───── 타임라인 ─────
let dr=null,h='';const starts=[],SH=[];
function drawGantt(){h='';const L=planEps();
const put=(cls,r,a,b,t='',at='')=>h+=`<div class="${cls}" ${at} style="grid-row:${r};grid-column:${col(a)}/${col(b)+1}">${t}</div>`;
SH.length=0;L.forEach((e,i)=>{const l=SH[SH.length-1],b0=BASE[EP.indexOf(e)].shoot;if(l&&l.b0===b0){l.b=i;l.n.push(e.n)}else SH.push({b0,d:e.shoot,est:e.est,a:i,b:i,n:[e.n]})});
const last=3+L.length;
h+=`<div class="corner" style="grid-row:1/4;grid-column:1"><span>상태</span><span>회차</span></div><div class="picks" style="grid-row:1/4;grid-column:2">${ROLES.map(x=>`<span>${x[1]}</span>`).join('')}</div>`;
starts.length=0;
for(let i=0;i<DAYS;i++){const n=S+i,x=f(n),hol=HOL.some(v=>D(v)===n);
 put('bgc'+(hol?' hol':'토일'.includes(x.w)?' off':''),`1/${last+1}`,n,n);
 put('day'+(hol||x.w==='일'?' r':''),3,n,n,`<b>${x.d}</b>${x.w}`);
 if(i===0||x.d===1)starts.push([n,x.m]);}
starts.forEach(([n,m],k)=>put('mon',1,n,k+1<starts.length?starts[k+1][0]-1:S+DAYS-1,`<span>${m}월</span>`));
HOLS.forEach(o=>put('hl',2,D(o.d[0]),D(o.d[o.d.length-1]),o.n));
const rows=[];
L.forEach((e,row)=>{const i=EP.indexOf(e),r=4+row,c=' c'+i%3;
 h+=`<div class="side${c}" style="grid-row:${r};grid-column:1">${stBtn(e,'gst')}<div><button type="button" class="epl" data-open="${e.n}">${e.n}</button><span>${full(e.pub)}<em> 발행</em></span></div></div><div class="picks" style="grid-row:${r};grid-column:2">${ROLES.map(x=>pick(e,x[0])).join('')}</div>`;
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
 const extra=DASHONLY.length,near=extra&&e.clip&&Math.abs(D(e.clip)-D(e.thumb))<3;
 if(extra&&e.clip)sub('clip',near?' up':'','숏폼 구간제안');
 if(extra)sub('thumb',' t','썸네일');
 rows.push(lanes.length*36+(near?56:extra?36:28));
});
SH.forEach(o=>put('shoot'+(o.est?' est':'')+(dr&&dr.k==='shoot'&&dr.eps.includes(o.n[0])?' on':''),`${4+o.a}/${5+o.b}`,D(o.d),D(o.d),'촬영',`data-mv="shoot" data-ep="${o.n[0]}"`));
if(today>=S&&today<S+DAYS)put('now',`4/${last+1}`,today,today);
$('g').style.gridTemplateRows=`28px 18px 44px ${rows.map(x=>`minmax(${x}px,auto)`).join(' ')}`;
$('g').innerHTML=h;
}
const box=document.querySelector('.gantt'), go=n=>{const w=$('g').querySelector('.bgc').getBoundingClientRect().width;const k=$('g').querySelector('.picks'),off=getComputedStyle(k).position==='sticky'||n===S?0:k.offsetWidth;box.scrollLeft=off+(n-S)*w};
drawGantt();
$('jump').innerHTML=starts.filter(x=>x[0]<D('2027-05-01')).map(([n,m])=>`<button type="button" data-n="${n}">${m}월</button>`).join('');
$('jump').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.n)};
const td=(e,k,n='없음')=>{const s=dateOf(e,k);return s?`<td class="${canEdit?'ec':''}">${dcell(e,k,full(s)+(k==='shoot'&&e.est?' 예상':''))}</td>`:'<td class="none">'+n+'</td>'};
function fbCell(e){const fb=todos().filter(x=>x.ep===e.n),op=fb.filter(x=>!x.done_at).length;
 return `<button type="button" class="cel go" data-open="${e.n}" data-fb>${fb.length?(op?`<b>${op}</b>건 남음 <span class="dim">/ ${fb.length}</span>`:`<span class="ok">${fb.length}건 모두 반영</span>`):Object.keys(FSTAGE).some(k=>wrote(e.n,k))?'있음':'<span class="dim">없음</span>'}</button>`}
function drawLists(){
 $('tb').innerHTML=planEps().map(e=>[e,EP.indexOf(e)]).map(([e,i])=>`<tr class="${doing(e)?'doing':''}"><th><button type="button" class="epl" data-open="${e.n}"><i class="tag c${i%3}"></i>${e.n}</button></th><td class="ec">${stBtn(e,'cel')}</td>${ROLES.map(x=>`<td class="pc">${pick(e,x[0])}</td>`).join('')}<td class="ec">${fbCell(e)}</td>${td(e,'shoot')}${['give','cut1','cut2','post1','post2','post3',...DASHONLY,'sdraft','pub'].map(k=>td(e,k,['give','post3','clip','sdraft'].includes(k)?'-':'없음')).join('')}${td(e,'s0')}${td(e,'s1')}</tr>`).join('');
}

// ───── 서버 ─────
const API='https://dmpfjmcxnvslzsjvhmjh.supabase.co';
let tok=null;
try{tok=localStorage.getItem('em24_s')}catch(e){}
// 저장된 로그인을 확인하는 동안에는 로그인 화면을 띄우지 않는다
let checking=!!tok;
const keep=t=>{tok=t;try{t?localStorage.setItem('em24_s',t):localStorage.removeItem('em24_s');localStorage.removeItem('em24_c')}catch(e){}};
let sayT;const say=(t,bad)=>{$('msg').textContent=t;$('msg').className='msg'+(bad?' bad':'');clearTimeout(sayT);if(t!=='저장 중')sayT=setTimeout(()=>$('msg').textContent='',bad?7000:3500)};
// 읽기와 쓰기 모두 emart24 함수(로그인)를 거친다
// DB가 아일랜드(eu-west-1)에 있어서 함수도 그 옆에서 돌린다. 서울에서 돌면 DB를 여러 번 오가느라 3초씩 걸린다.
// text/plain은 브라우저가 본 요청 전에 보내는 확인 요청(OPTIONS)을 없애려는 것. 서버는 형식과 상관없이 JSON으로 읽는다
async function call(a,body={},keepalive=false,fn='emart24'){
 const r=await fetch(API+'/functions/v1/'+fn+(a==='login'?'':'?forceFunctionRegion=eu-west-1'),{method:'POST',keepalive,headers:{'Content-Type':'text/plain'},body:JSON.stringify({a,t:tok,...body})});
 const j=await r.json().catch(()=>({}));if(r.ok)return j;
 throw Object.assign(Error(r.status===401&&a!=='login'?'auth':'save'),{text:j.error,status:r.status});
}
const paintPlan=()=>{const sx=box.scrollLeft;drawGantt();drawLists();box.scrollLeft=sx};
const redraw=()=>{paintPlan();draw()};
// 로그인이 풀려도 쓰던 피드백은 다시 로그인하면 이어서 저장한다
let stash=null;
const fail=e=>{if(e.message==='auth'){stash=me&&{name:me.name,l:FB.filter(x=>dirty.has(x.id))};logout('로그인이 풀렸어요. 다시 로그인해 주세요')}else say(e.text||'저장하지 못했어요. 잠시 후 다시 해 주세요',1)};
// 저장 요청을 보내고, 되면 받아온 내용으로 화면을 다시 그린다
async function act(a,body,done){say('저장 중');try{const j=await call(a,body);if(j.data)setData(j.data);if(j.accounts)AC=j.accounts;draw();say(done||'저장했어요');return true}catch(e){fail(e);return false}}
// 아직 저장 안 된 피드백 줄은 받아온 것보다 화면에 있는 것이 우선이다
let URLS={},DONEUP={},CM=[];const dirty=new Set(),gone=new Set(),busy=new Set();
// 서명 주소는 받을 때마다 달라진다. 1시간은 같은 주소를 써서 브라우저가 받아 둔 사진을 다시 쓰게 한다
const pin=(p,u)=>{if(p&&u&&!(URLS[p]&&Date.now()-URLS[p].at<=36e5))URLS[p]={u,at:Date.now()};return(URLS[p]||{}).u||''};
function setData(d){const hold=new Map(FB.filter(x=>x.ghost||x.up||dirty.has(x.id)||busy.has(x.id)).map(x=>[x.id,x]));
 (d.feedback||[]).forEach(x=>x.body=tc(x,x.body));
 FB=(d.feedback||[]).filter(x=>!hold.has(x.id)&&!gone.has(x.id)&&!busy.has(x.id)).concat([...hold.values()]);
 CM=d.comments||[];Object.entries(d.img||{}).forEach(([p,u])=>pin(p,u));AS=(d.assets||[]).map(x=>x.path?{...x,url:pin(x.path,x.url),turl:pin(x.thumb,x.turl)}:x);FD={};LK=(d.links||[]).filter(x=>{const f=x.ep!=='공통'&&x.label==='드라이브 폴더';if(f)FD[x.ep]=x.url;return!f});DV={};(d.deliver||[]).forEach(x=>DV[x.ep+'|'+x.stage]=x);ST={};(d.status||[]).forEach(x=>ST[x.ep]=x);loaded=true}
// 저장된 담당자와 날짜. 막대를 끌거나 담당자를 고르는 중이면 건드리지 않는다
function setPlan(p){if(!p||dr||!pop.hidden||!ed.hidden)return;
 A={};p.assign.forEach(x=>(A[x.ep]=A[x.ep]||{})[x.role]=x.name);X={};p.dates.forEach(x=>(X[x.ep]=X[x.ep]||{})[x.stage]={s:x.s,d:x.d});applyDates()}
const enter=(j,paint)=>{checking=false;me={name:j.name,role:j.role,dates:!!j.dates,assign:!!j.assign};people=j.people||[];if(stash&&stash.name===j.name){FB=stash.l;FB.forEach(x=>dirty.add(x.id));sched()}stash=null;if(j.data)setData(j.data);if(j.accounts)AC=j.accounts;if(!mgr())gEd=null;setGuide(j.guide);setPlan(j.plan);canEdit=me.dates&&PAGE==='dash';document.body.classList.toggle('ed',canEdit);if(paint!==false)draw()};
function logout(t){dirty.clear();gone.clear();hist=[];redo=[];P=null;fbEp=null;URLS={};CM=[];cm=null;keep(null);me=null;people=null;FB=[];LK=[];AS=[];FD={};DV={};ST={};AC=[];loaded=false;last=null;lastSig='';setGuide();A={};X={};applyDates();redraw();setEdit(false);draw();if(t)say(t,1)}
// 새로고침하면 지난번에 보던 내용을 먼저 보여주고, 새 내용이 오면 바꾼다. 그 사이(1초쯤)에는 옛 내용을 고치지 못하게 main을 잠근다.
// 이 브라우저에만 두고, 로그아웃하거나 로그인이 풀리면 지운다
let last=null,lastSig='',lastAt=0,old=false;
const live=(o,h)=>Object.fromEntries(Object.entries(o).filter(([,v])=>v.u.startsWith('http')&&Date.now()-v.at<h*36e5));
function remember(){if(!me||!tok||!last||old)return;
 const j={...last,accounts:undefined,people,data:{...last.data,img:{},feedback:FB.filter(x=>!x.ghost&&!x.up),comments:CM,assets:AS.map(x=>x.path?{...x,url:'',turl:''}:x),links:[...LK,...Object.entries(FD).map(([ep,url])=>({ep,url,label:'드라이브 폴더'}))],deliver:Object.values(DV),status:Object.values(ST)},
  plan:{assign:Object.entries(A).flatMap(([ep,o])=>Object.entries(o).map(([role,name])=>({ep,role,name}))),dates:Object.entries(X).flatMap(([ep,o])=>Object.entries(o).map(([stage,v])=>({ep,stage,...v})))},guide:{rev:G.rev,sections:G.sections,files:{}}};
 try{localStorage.setItem('em24_c',JSON.stringify({k:tok,j,u:live(URLS,11),g:live(GF,11)}))}catch(e){}}
function recall(){try{const c=JSON.parse(localStorage.getItem('em24_c'));if(!c||c.k!==tok)return;
  URLS=live(c.u,11);GF=live(c.g,11);old=true;$('main').inert=true;enter(c.j)}
 catch(e){try{localStorage.removeItem('em24_c')}catch(x){}}}
// 서명 주소는 받을 때마다 달라져서 빼고 비교한다
const sigOf=j=>JSON.stringify([j.name,j.role,j.dates,j.assign,j.people,{...j.data,img:0,assets:(j.data.assets||[]).map(x=>x.path?{...x,url:0,turl:0}:x)},j.plan,{...j.guide,files:0}]);
async function session(){
 if(!tok)return false;
 try{const j=await call('me'),g=sigOf(j);
  // 지난번에 받은 것과 똑같으면 다시 그리지 않는다. 사진 주소가 오래되지 않게 1시간에 한 번은 그린다
  const same=me&&g===lastSig&&tab!=='acct'&&Date.now()-lastAt<36e5;
  const open=dr||!pop.hidden||!ed.hidden;// 창이 열려 있으면 일정은 못 바꾸니 다음에 다시 그린다
  last=j;old=false;enter(j,!same);if(!same){lastSig=open?'':g;lastAt=Date.now()}return true}
 catch(e){if(e.message==='auth'){if(old)logout();else keep(null)}if(checking){checking=false;draw()}if(e.message!=='auth')say('불러오지 못했어요. 새로고침해 주세요',1);return false}
 finally{old=false;$('main').inert=false}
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
const setX=(eps,k,v)=>{eps.forEach(n=>{X[n]={...X[n]};if(v[n])X[n][k]=v[n];else delete X[n][k]});applyDates();paintPlan()};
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

// ───── 칸 눌러서 고치기: 날짜는 달력, 상태는 고르기 ─────
const ed=document.createElement('div');ed.className='pop ed2';ed.hidden=true;ed.setAttribute('role','dialog');document.body.append(ed);
let ec=null; // 열려 있는 칸 {t:date|st, ep, k, eps, m:보는 달, y, x, busy}
const ecell=()=>ec&&[...document.querySelectorAll('[data-ed]')].find(b=>b.dataset.ed===ec.t&&b.dataset.ep===ec.ep&&(b.dataset.k||'')===ec.k&&b.offsetParent);
function closeEd(back){if(!ec)return;const c=ecell();ec=null;ed.hidden=true;if(c){c.setAttribute('aria-expanded','false');if(back)c.focus({preventScroll:true})}}
function placeEd(){const c=ecell();if(!c)return closeEd();c.setAttribute('aria-expanded','true');
 const r=c.getBoundingClientRect(),hh=ed.offsetHeight;ec.y=r.top;ec.x=r.left;
 ed.style.left=Math.max(8,Math.min(r.left,innerWidth-ed.offsetWidth-8))+'px';
 ed.style.top=Math.max(8,r.bottom+4+hh>innerHeight?(r.top-4-hh>0?r.top-4-hh:innerHeight-hh-8):r.bottom+4)+'px'}
function openEd(t,ep,k){closePop();closeEd();const e=EP.find(x=>x.n===ep);
 ec={t,ep,k,eps:k==='shoot'?SH.find(o=>o.n.includes(ep)).n.slice():[ep]};ed.hidden=false;
 if(t==='date'){ec.m=dateOf(e,k).slice(0,7);drawCal(dateOf(e,k))}else{drawSt();ed.querySelector('[aria-current]')?.focus({preventScroll:true})}
 placeEd()}
const LASTDAY=S+DAYS-1;
function drawCal(focus){const e=EP.find(x=>x.n===ec.ep),sel=dateOf(e,ec.k),[y,m]=ec.m.split('-').map(Number),a=D(ec.m+'-01'),n=new Date(Date.UTC(y,m,0)).getUTCDate(),t=ec.eps.join('·')+' '+LABEL(e,ec.k);
 ed.setAttribute('aria-label',t+' 날짜 고르기');
 ed.innerHTML=`<div class="edh"><b>${t}</b></div><div class="calh"><button type="button" data-m="-1" aria-label="이전 달"${a<=S?' disabled':''}>‹</button><span>${y}년 ${m}월</span><button type="button" data-m="1" aria-label="다음 달"${a+n>LASTDAY?' disabled':''}>›</button></div>
 <div class="cal">${[...W].map(w=>`<i>${w}</i>`).join('')}${Array.from({length:n},(_,i)=>{const q=a+i,d=iso(q),r=f(q).w==='일'||HOL.includes(d);
  return `<button type="button" data-d="${d}" class="${r?'r':''}${q===today?' td':''}"${i?'':` style="grid-column:${W.indexOf(f(q).w)+1}"`}${d===sel?' aria-current="date"':''}${q<S||q>LASTDAY?' disabled':''} aria-label="${full(d)}">${i+1}</button>`}).join('')}</div>`;
 if(focus)ed.querySelector(`[data-d="${focus}"]`)?.focus({preventScroll:true})}
function drawSt(){const e=EP.find(x=>x.n===ec.ep),h=handSt(e),row=(v,t)=>`<button type="button" data-v="${v}"${v===h?' aria-current="true"':''}>${t}${v===h?'<span aria-label="선택됨">✓</span>':''}</button>`;
 ed.setAttribute('aria-label',ec.ep+' 상태 고르기');
 ed.innerHTML=`<div class="edh"><b>${ec.ep} 상태</b></div>${row('',`<span class="au">자동 ${stTag(e,autoSt(e))}</span>`)}<hr>${stsOf(e).map(k=>row(k,stTag(e,k))).join('')}`}
async function saveSt(ep,st){const e=EP.find(x=>x.n===ep);closeEd();
 await act('status',{ep,st,base:autoSt(e)},`${ep} 상태: ${st?stName(e,st):'자동'}`);
 [...document.querySelectorAll('[data-ed="st"]')].find(c=>c.dataset.ep===ep&&c.offsetParent)?.focus({preventScroll:true})}
ed.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;
 if(ec.t==='st')return b.dataset.v===handSt(EP.find(x=>x.n===ec.ep))?closeEd(1):saveSt(ec.ep,b.dataset.v);
 if(ec.t!=='date')return;
 if(b.dataset.m){const [y,m]=ec.m.split('-').map(Number);ec.m=new Date(Date.UTC(y,m-1+ +b.dataset.m,1)).toISOString().slice(0,7);drawCal();ed.querySelector(`[data-m="${b.dataset.m}"]:not(:disabled),[data-m]:not(:disabled)`)?.focus({preventScroll:true});return placeEd()}
 const {ep,k,eps}=ec,e=EP.find(x=>x.n===ep),d=b.dataset.d;
 if(d===dateOf(e,k))return closeEd(1);
 // 막대는 끝나는 날을 바꾼다. 시작일보다 앞을 고르면 그날 하루짜리가 된다
 const v={s:BARS.includes(k)?(e.from[k]>d?d:e.from[k]):null,d},old={};eps.forEach(n=>old[n]=(X[n]||{})[k]);
 closeEd();setX(eps,k,Object.fromEntries(eps.map(n=>[n,v])));saveDates(eps,k,v,old);
 [...document.querySelectorAll('[data-ed="date"]')].find(c=>c.dataset.ep===ep&&c.dataset.k===k&&c.offsetParent)?.focus({preventScroll:true})};
ed.onkeydown=ev=>{if(ev.key==='Escape')return closeEd(1);
 if(ec.t==='st'&&(ev.key==='ArrowDown'||ev.key==='ArrowUp')){ev.preventDefault();const l=[...ed.querySelectorAll('button')];l[(l.indexOf(document.activeElement)+(ev.key==='ArrowDown'?1:-1)+l.length)%l.length].focus();return}
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[ev.key],d=document.activeElement.dataset.d;if(!step||!d)return;
 ev.preventDefault();const q=clamp(D(d)+step,S,LASTDAY),n=iso(q);if(n.slice(0,7)!==ec.m){ec.m=n.slice(0,7);drawCal(n);placeEd()}else ed.querySelector(`[data-d="${n}"]`).focus({preventScroll:true})};
document.addEventListener('pointerdown',ev=>{if(!ed.contains(ev.target)&&!ev.target.closest('[data-ed]'))closeEd()});
addEventListener('scroll',ev=>{if(!ec||ev.target===ed)return;const c=ecell(),r=c&&c.getBoundingClientRect();if(!r||Math.abs(r.top-ec.y)+Math.abs(r.left-ec.x)>4)closeEd()},true);
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-ed]');if(!b)return;const {ed:t,ep,k=''}=b.dataset;
 if(ec&&ec.t===t&&ec.ep===ep&&ec.k===k)return closeEd(1);openEd(t,ep,k)});

// 보기 방식: 고른 것을 이 브라우저에 기억한다
let view='table';try{if(localStorage.getItem('em24_view2')==='cal')view='cal'}catch(e){}
function showView(){const c=view==='cal',no=!planEps().length;$('pnone').hidden=!no;document.querySelectorAll('#v-plan .bartop,#v-plan .legend').forEach(x=>x.hidden=no);
 box.hidden=no||!c;$('tbox').hidden=no||c;$('jump').hidden=!c;$('lg').hidden=no||!c;
 $('vw').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view))}
$('vw').onclick=e=>{const b=e.target.closest('button');if(!b)return;closePop();closeEd();view=b.dataset.v;try{localStorage.setItem('em24_view2',view)}catch(x){}showView();toNow()};

// ───── 화면 전환 ─────
let tab=(location.hash||'').slice(1);if(!NAV.some(x=>x[0]===tab))tab=NAV[0][0];
let fbEp=null,planSeen=false;
// 일정에서 연 회차 페이지. 피드백 화면을 같이 쓰고 위에 회차 정보와 기획안·소스가 붙는다
// 주소는 #ep-1(1화), #ep-0(티징). 처음에 쓰던 #ep-1화 주소도 열린다
const epOf=h=>{const m=/^#ep-(\d{1,2})(?!\d)/.exec(h);return m&&EP[+m[1]]?EP[+m[1]].n:h.startsWith('#ep-')?EP[0].n:null};
let epv=epOf(location.hash);if(epv)tab='fb';
// 달력을 처음 볼 때 오늘 근처로 옮긴다
const toNow=()=>{if(planSeen||view!=='cal')return;const l=planEps();if(!l.length)return;planSeen=true;const n=Math.max(today-3,PAGE==='dash'?S:Math.min(...l.map(e=>D(e.shoot)))-1);if(n>S)go(n)};
// 두 페이지 모두 로그인해야 보인다. 대시보드는 PD·PM만
function gate(){
 if(PAGE==='dash'){
  if(!me)return ['대시보드','',1];
  if(!mgr())return ['대시보드','PD·PM만 볼 수 있어요.',0];
 }else if(!me)return ['편집자 페이지','',1];
 return null;
}
function draw(){
 // 맡지 않은 회차의 주소로 들어오면 일정으로 보낸다
 if(me&&epv&&gate()===null&&!planEps().some(e=>e.n===epv)){epv=null;tab='plan';try{history.replaceState(null,'','#plan')}catch(e){}}
 closePop();closeEd();drawQk();drawRq();
 const g=gate();
 document.querySelectorAll('#nav button').forEach(b=>{b.setAttribute('aria-current',b.dataset.v===(epv?'plan':tab)?'page':'false');
  b.hidden=!me});
 NAV.forEach(([k])=>$('v-'+k).hidden=!!g||k!==tab);
 $('gate').hidden=!g||checking;
 if(g)$('gate').innerHTML=`<h1>${g[0]}</h1>${g[1]?`<p>${g[1]}</p>`:''}<div class="row">${g[2]?'<button type="button" class="btn pri" data-login>로그인</button>':'<button type="button" class="btn" data-logout>다른 계정으로 로그인</button>'}${PAGE==='dash'?`<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="../editors/">편집자 페이지로</a>`:''}</div>`;
 $('who').innerHTML=checking?'':(me?`<div class="me"><b>${esc(me.name)}</b> ${mgr()?'PD·PM':'편집자'}</div>`:'')
  +(PAGE==='editor'?(mgr()?`<a href="../dashboard/">${ico('dash')}대시보드</a>`:''):`<a href="../editors/">${ico('edit')}편집자 페이지</a>`)
  +(me?`<button type="button" data-logout>${ico('out')}로그아웃</button>`:`<button type="button" data-login>${ico('in')}로그인</button>`);
 if(g)return;
 ({fb:drawFb,guide:drawGuide,files:drawFiles,acct:drawAcct,plan:()=>{if(!dr)paintPlan();showView();toNow()}})[tab]();
}
function openEp(ep,fb){closeEd();closeMenu();flush();hist=[];redo=[];epv=null;delete fbSt[ep];if(fb)fbSt[ep]=stageOf(EP.find(e=>e.n===ep));epv=ep;tab='fb';
 try{history.pushState(null,'','#ep-'+EP.findIndex(e=>e.n===ep))}catch(e){}draw();scrollTo(0,0)}
// 뒤로 가기
addEventListener('popstate',()=>{closeEd();closeMenu();flush();epv=epOf(location.hash);const t=location.hash.slice(1);tab=epv?'fb':NAV.some(x=>x[0]===t)?t:NAV[0][0];draw()});
function show(t){closeEd();closeMenu();flush();epv=null;tab=t;try{history.replaceState(null,'','#'+t)}catch(e){}draw();scrollTo(0,0)}
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.v)};
document.addEventListener('click',e=>{
 if(e.target.closest('[data-back]')){e.preventDefault();return show('plan')}
 if(e.target.closest('[data-login]'))return login();
 if(e.target.closest('[data-logout]')){flush(true);return logout()}
 const o=e.target.closest('[data-open]');if(o)return openEp(o.dataset.open,'fb' in o.dataset);
});

// ───── 왼쪽 메뉴의 바로가기 (대시보드) ─────
// 주소는 저장소가 공개라 코드에 두지 않고 emart24_links의 '공통' 줄에서 이름으로 찾는다. 주소가 없는 칸을 누르면 넣는다
const QK=[['촬영원본 공유 폴더','cam'],['편집자 공유용 드라이브','cut'],['클라이언트 공유용 드라이브','biz'],['클라이언트 일정 확인 시트','date'],['클라이언트 피드백 확인 시트','talk']];
function drawQk(){
 const q=$('qk');if(!q)return;
 q.hidden=!mgr()||!loaded;
 q.innerHTML=q.hidden?'':'<div class="qkt" id="qkt">바로가기</div>'+QK.map(([n,k],i)=>{const l=LK.findLast(x=>x.ep==='공통'&&x.label===n);
  return l?`<a href="${esc(l.url)}" target="_blank" rel="noopener">${ico(k)}${n}</a>`:`<button type="button" data-qk="${i}" aria-haspopup="dialog" aria-label="${n} 링크 넣기">${ico(k)}${n}<span aria-hidden="true">+</span></button>`}).join('');
}
if($('qk')){
 const d=document.createElement('dialog');d.setAttribute('aria-labelledby','qdt');
 d.innerHTML='<form><h2 id="qdt"></h2><label>링크<input name="url" type="url" required maxlength="500" pattern="https?://.+" placeholder="https://"></label><div class="row"><button type="button" class="btn">취소</button><button class="btn pri">넣기</button></div></form>';
 document.body.append(d);
 const f=d.querySelector('form');let n='';
 $('qk').onclick=e=>{const b=e.target.closest('[data-qk]');if(!b)return;const t=QK[b.dataset.qk][0];if(n!==t)f.reset();n=t;$('qdt').textContent=n;d.showModal();f.elements.url.focus()};
 f.querySelector('[type=button]').onclick=()=>d.close();
 f.onsubmit=async e=>{e.preventDefault();d.close();if(await act('link_add',{ep:'공통',label:n,url:f.elements.url.value.trim()},'링크를 넣었어요'))f.reset()};
}

// ───── 왼쪽 아래 페이지 수정 요청 (대시보드) ─────
// 요청은 emart24-req 함수가 emart24_requests에 쌓고, Claude가 읽어서 고친 뒤 상태와 답을 적는다
const RQS={new:'반영 검토 중',doing:'반영 중',ask:'확인 필요',done:'반영 완료'};
let rq=null;
function drawRq(){const b=$('rqb');if(!b)return;b.hidden=!mgr();if(b.hidden&&rq){rq.close();rq.f.reset();rq.l.innerHTML=''}}
if($('rqb')){
 const b=$('rqb'),d=document.createElement('div');d.className='rq';d.hidden=true;d.setAttribute('role','dialog');d.setAttribute('aria-label','페이지 수정 요청');
 b.innerHTML=ico('edit')+'페이지 수정 요청';
 d.innerHTML='<form><textarea name="body" required maxlength="2000" rows="4" aria-label="수정할 내용" placeholder="이 페이지, 이렇게 바꾸면 좋겠다 하는 걸 적어주세요"></textarea><button class="btn pri">보내기</button></form><div class="rql"></div>';
 document.body.append(d);
 const f=d.querySelector('form'),l=d.querySelector('.rql'),ta=f.elements.body,go=f.querySelector('button');
 const req=(a,x)=>call(a,x,false,'emart24-req');
 const paint=j=>{if(!mgr())return;l.innerHTML=j.requests.map(x=>`<div class="rqi"><div class="rqh"><b>${esc(x.author)}</b><em>${kst(x.created_at)}</em>${x.status==='new'?`<button type="button" class="btn sm txt" data-rqdel="${x.id}">지우기</button>`:''}<span class="rqs ${x.status}">${RQS[x.status]||''}</span></div><p>${esc(x.body)}</p>${x.reply?`<p class="rqa">${esc(x.reply)}</p>`:''}</div>`).join('')};
 const close=back=>{if(d.hidden)return;d.hidden=true;b.setAttribute('aria-expanded','false');if(back)b.focus()};
 rq={close,f,l};
 b.onclick=()=>{if(!d.hidden)return close();d.style.bottom=innerHeight-b.getBoundingClientRect().top+6+'px';d.hidden=false;b.setAttribute('aria-expanded','true');ta.focus();req('list').then(paint).catch(fail)};
 f.onsubmit=async e=>{e.preventDefault();const body=ta.value.trim();if(!body||go.disabled)return;go.disabled=true;
  try{paint(await req('add',{body,page:location.hash||'#plan'}));f.reset();say('요청을 보냈어요')}catch(e){fail(e)}go.disabled=false};
 l.onclick=async e=>{const x=e.target.closest('[data-rqdel]');if(!x||x.disabled)return;x.disabled=true;try{paint(await req('del',{id:+x.dataset.rqdel}))}catch(e){x.disabled=false;fail(e)}};
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close(1)});
 d.onkeydown=e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)&&!e.isComposing)f.requestSubmit()};
 document.addEventListener('pointerdown',e=>{if(!d.contains(e.target)&&!b.contains(e.target))close()});
}

// ───── 공통 계산 ─────

// ───── 피드백: 회차·차수마다 한 페이지, 한 줄이 한 블록 ─────
// 새 줄은 글이고 필요할 때만 체크리스트로 바꾼다. 기획안과 소스도 같은 방식이다
// 블록 kind: todo 체크리스트, text 글, h 제목, img 사진(body는 캡션)
const FT={todo:'체크리스트',text:'일반 텍스트',h:'제목',img:'사진',file:'파일'},BMAX=2000;
const media=x=>x.kind==='img'||x.kind==='file';
const fname=(e,k)=>DOCS[k]||FSTAGE[k];
// 후반은 일정에 한 번만 있는 회차(티징)도 피드백에서는 1·2·3차로 나눈다
const fstages=e=>Object.keys(FSTAGE).filter(k=>(k.startsWith('short')?e.s.length:k.startsWith('post')||e[k])||FB.some(x=>x.ep===e.n&&x.stage===k));
const blocks=(ep,st)=>FB.filter(x=>x.ep===ep&&x.stage===st).sort((a,b)=>a.pos-b.pos||a.id-b.id);
const byId=id=>FB.find(x=>x.id===+id);
const isEp=()=>EP.find(e=>e.n===fbEp);
let fbSt={},P=null,fbLast=null;try{fbLast=JSON.parse(localStorage.getItem('em24_fb'))}catch(e){} // P: 지금 쓰고 있는 페이지 {ep,stage}
const epTabs=e=>[...Object.keys(DOCS).filter(k=>k!=='splan'||e.s.length),...fstages(e)];
// 처음 열 차수: 안 끝난 피드백이 있는 차수, 없으면 가장 최근에 쓴 차수, 그것도 없으면 다음 마감 차수
function stageOf(e){const l=epTabs(e);if(l.includes(fbSt[e.n]))return fbSt[e.n];if(epv)return 'plan';
 const l2=fstages(e),has=t=>l2.filter(k=>t.some(x=>x.ep===e.n&&x.stage===k)).pop();
 return has(todos().filter(x=>!x.done_at))||has(FB.filter(x=>!x.ghost&&real(x)))||(n=>n==='post2'&&!e.post1?'post1':l2.includes(n)?n:l2[0])(nextOf(e))}
// 타임코드로 바꾸기: 0501, 0136~0158, 5분1초를 05:01 모양으로. 가격·연도·길이로 보이는 숫자는 그대로 둔다
// 정규식 뒤돌아보기(lookbehind)는 옛 사파리에서 화면 전체가 멈춰서 앞 글자는 직접 본다
const TLEN=/^\s*(정도|이내|내외|내로|안에|안으로|동안|간격|짜리|이상|이하|미만|분량|길이|가량|(만|간|씩|더|전|후|뒤)(?=$|[\s,.)에]))|^으?로(?=\s|$)/, TUNIT=/^\s?((원|개|년|명|회|만|천|백|배|번|장|건|칼로리)(?=$|[\s,.)~]|[을를이가은는에의로도]|으로|짜리|정도|대)|(kcal|ml|mg|kg|g|px|p|fps|k)(?![a-z]))/i;
const mmss=s=>s.length===6?s.slice(0,2)+':'+s.slice(2,4)+':'+s.slice(4):s.slice(0,2)+':'+s.slice(2);
const okT=s=>/^([0-5]\d[0-5]\d|0\d[0-5]\d[0-5]\d)$/.test(s);
const normLine=l=>l.split(/(https?:\/\/\S+)/).map((p,i)=>{if(i%2)return p;
 const head=o=>!i&&/^[\s\[(•·*-]*$/.test(p.slice(0,o));
 p=p.replace(/(?:(\d)시간\s?)?(\d{1,2})분\s?(\d{1,2})초/g,(m,h,a,b,o,t)=>/\d$/.test(t.slice(0,o))||+b>59||+a>59||TLEN.test(t.slice(o+m.length))?m:(h?h+':':'')+a.padStart(2,0)+':'+b.padStart(2,0));
 p=p.replace(/^([\s\[(•·*-]*)(?:(\d{1,2})분(?=에|부터|쯤|\s(?!\d+초)|$)|(\d{1,2})초(?=에|부터|쯤))/,(m,x,a,b,o,t)=>i||+(a||b)>59||TLEN.test(t.slice(m.length))?m:x+(a?a.padStart(2,0)+':00':'00:'+b.padStart(2,0)));
 return p.replace(/(\d+)(?:(\s*[~–-]\s*)(\d+))?/g,(m,a,g,b,o,t)=>{const pre=t.slice(0,o),post=t.slice(o+m.length);
  if(/[A-Za-z가-힣.:\/#₩$%=_+-]$/.test(pre)&&!/(^|[\s(\[])[-•*]$/.test(pre)||/(^|\D)\d{1,3},$/.test(pre)||/^([\d:\/%_A-Za-z]|[.,-]\d|\.\w)/.test(post)&&!/^,\d{4}(?!\d)/.test(post))return m;
  if(b!==undefined)return okT(a)&&okT(b)&&(!/-/.test(g)||a[0]==='0'||head(o))?mmss(a)+g+mmss(b):m;
  if(!okT(a)||a[0]!=='0'&&TUNIT.test(post))return m;
  return a[0]==='0'||!/^20[23]/.test(a)&&(head(o)||/^\s?~/.test(post)||/^(에|부터|까지|쯤|말고)/.test(post))?mmss(a):m})}).join('');
const norm=t=>/\d/.test(t)?t.split('\n').map(normLine).join('\n'):t;
const NOTC=new Set(); // 되돌리기로 숫자를 살린 줄. 다시 바꾸지 않는다
const tc=(x,t)=>DOCS[x.stage]||x.kind==='file'||NOTC.has(x.id)?t:norm(t);
const code=t=>{let o='',at=0;t.replace(/\d{1,2}:[0-5]\d(?::[0-5]\d)?(?:\s*[-~–]\s*\d{1,2}:[0-5]\d(?::[0-5]\d)?)?/g,(m,i)=>{
 if(m==='9:16'||/([\d:.\/]|오[전후]\s?)$/.test(t.slice(0,i))||/^[\d:]/.test(t.slice(i+m.length)))return m;o+=esc(t.slice(at,i))+`<code>${m}</code>`;at=i+m.length;return m});return o+esc(t.slice(at))};
const rich=t=>t.split(/(https?:\/\/[^\s<>"']+)/).map((v,i)=>i%2?`<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v)}</a>`:code(v)).join('');
const IFL='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9 1.75H4.25a1 1 0 0 0-1 1v10.5a1 1 0 0 0 1 1h7.5a1 1 0 0 0 1-1V5.5zM9 1.75V5.5h3.75"/></svg>';
// PDF와 mp4는 새 탭에서 바로 보고, 나머지는 원래 이름으로 내려받는다
const fileUrl=x=>{const u=srcOf(x);return u&&!/\.(pdf|mp4)$/i.test(x.body)?u+(u.includes('?')?'&':'?')+'download='+encodeURIComponent(x.body):u};
const srcOf=x=>x.blob||(URLS[x.img]||{}).u||'';
function blk(x,w){
 const tx=w?`<div class="tx" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-multiline="true" aria-label="${FT[x.kind]}${x.kind==='img'?' 캡션':''}" data-ph="${x.ghost?{plan:'편집 참고사항 쓰기',splan:'숏폼 기획안 쓰기',src:'소스 쓰기'}[x.stage]||'피드백 쓰기':{todo:'체크리스트',text:'클릭해서 쓰기',h:'제목',img:'캡션'}[x.kind]}">${rich(x.body)}</div>`
  :x.body?`<div class="tx">${rich(x.body)}</div>`:'';
 const doc=!!DOCS[x.stage],chk=x.kind==='todo'||item(x),tag=x.kind==='todo'&&!doc?(w?`<button type="button" class="tg ${SRC[x.src]||'s-in'}" data-src aria-haspopup="dialog" aria-label="누구 피드백: ${esc(x.src)}">${esc(x.src)}</button>`:`<span class="tg ${SRC[x.src]||'s-in'}">${esc(x.src)}</span>`):'';
 return `<div class="bk k-${x.kind}${chk&&x.done_at?' done':''}${x.pin&&!x.done_at?' pin':''}${x.up?' up':''}${x.ghost?' gh':''}" data-id="${x.id}">${w?'<button type="button" class="hdl" aria-label="줄 메뉴" aria-haspopup="dialog"><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M3 3.5h.01M7 3.5h.01M3 8h.01M7 8h.01M3 12.5h.01M7 12.5h.01"/></svg></button>':''}${
  x.kind==='todo'||chk&&!w?`<input type="checkbox" data-done ${x.done_at?'checked':''} aria-label="반영 완료">`:''}${
  x.kind==='file'?(x.up?`<span class="fl">${IFL}<b>${esc(x.body)}</b><em>올리는 중</em></span>`:`<a class="fl" href="${esc(fileUrl(x))}" target="_blank" rel="noopener" draggable="false">${IFL}<b>${esc(x.body)}</b></a>`):x.kind==='img'?`<div class="fig"><button type="button" class="zm" data-zoom aria-label="사진 크게 보기"><img src="${esc(srcOf(x))}" alt="${esc(x.body)}" draggable="false"></button>${tx}</div>`:`${x.pin&&x.kind==='todo'?'<b class="star">중요</b>':''}${tx}`}${
  chk&&x.done_at&&!doc?`<span class="by">${esc(x.done_by)} 반영</span>`:''}${!doc&&x.kind!=='h'?`<button type="button" class="btn sm txt cmb" data-cm>코멘트</button>`:''}${tag}${doc?'':cmts(x)}</div>`}
// 줄 아래 코멘트. 로그인한 사람은 누구나 달고, 지우는 건 쓴 사람과 PD·PM만
let cm=null; // 쓰고 있는 코멘트 {id:줄, t:글}
const kst=t=>md(iso(Math.floor((Date.parse(t)+9*36e5)/864e5)));
function cmts(x){const l=CM.filter(c=>c.fb_id===x.id),o=cm&&cm.id===x.id;
 return l.length||o?`<div class="cms">${l.map(c=>`<div class="cmt"><b>${esc(c.author)}</b><span>${rich(norm(c.body))}</span><em>${kst(c.created_at)}</em>${c.author===me.name||canW()?`<button type="button" class="btn sm txt" data-cmdel="${c.id}">지우기</button>`:''}</div>`).join('')}${o?`<div class="cmt"><input class="cmi" maxlength="500" aria-label="코멘트" placeholder="코멘트" enterkeyhint="send" value="${esc(cm.t)}"><button type="button" class="btn sm pri" data-cmsend>남기기</button></div>`:''}</div>`:''}
async function sendCm(){if(!cm||cm.busy)return;const o=cm,t=o.t.trim();if(!t){cm=null;return drawFb()}o.busy=true;
 try{await flush();CM=(await call('fb_cmt',{id:o.id,body:t})).comments;if(cm===o)cm=null;say('코멘트를 남겼어요')}catch(e){o.busy=false;fail(e)}
 if(tab==='fb'&&me)drawFb()}
const fdLink=(ep,t='드라이브 폴더 열기')=>FD[ep]?`<a href="${esc(FD[ep])}" target="_blank" rel="noopener">${t}</a>`:'';
// 회차 페이지와 피드백 화면 위쪽: 일정표와 같은 칸을 그대로 쓴다
function epHead(e){const row=(k,t,v)=>`<div><dt>${ico(k)}${t}</dt><dd>${v}</dd></div>`,d=k=>dcell(e,k,full(dateOf(e,k))+(k==='shoot'&&e.est?' 예상':''));
 return `${epv?`<a class="back" href="#plan" data-back>‹ ${PLAN}</a>`:''}<h1>${e.n}</h1><dl class="prop">${row('st','상태',stBtn(e,'gst'))}${ROLES.map(([k,t])=>row('who',t,pick(e,k))).join('')}${row('date','촬영',d('shoot'))}${row('date','발행',d('pub'))}${FD[e.n]?row('dir','드라이브',fdLink(e.n,'폴더 열기')):''}</dl>`}
const epLinks=e=>LK.filter(x=>x.ep===e.n).map(x=>`<div class="lk"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a></div>`).join('');
// 파일 버튼이 따로 있는 탭
const TOPF={plan:'기획안 파일 첨부',splan:'숏폼 기획안 파일 첨부'};
// 버튼으로 고른 파일이 들어갈 순서: 기획안은 맨 위 파일들 바로 뒤, 나머지는 맨 아래
const dzAt=()=>{const l=list();if(!TOPF[P.stage])return l.length;const i=l.findIndex(x=>!media(x));return i<0?l.length:i};
// 줄에서 고른 파일은 그 줄 바로 아래(빈 줄이면 그 자리), 소스의 제목에서는 그 묶음 끝에 들어간다(빈 줄은 건너뛴다)
const secAt=id=>{const l=list(),h=l.findIndex(x=>x.id===id);if(h<0)return l.length;if(l[h].kind==='text'&&!l[h].body.trim())return h;if(l[h].kind!=='h'||l[h].stage!=='src')return h+1;let n=h+1,i=n;while(l[n]&&l[n].kind!=='h'){n++;if(media(l[n-1])||l[n-1].body.trim())i=n}return i};
function drawFb(){
 const L=planEps(),hasMine=PAGE==='editor'&&L.length;
 // 글을 쓰는 중에는 다시 그리지 않는다
 if(P&&$('pg')&&$('pg').contains(document.activeElement)&&document.activeElement.isContentEditable)return;
 closeMenu();if(epv)fbEp=epv;
 if(PAGE==='editor'&&!L.length){$('v-fb').innerHTML='<p class="empty">아직 맡은 회차가 없어요.</p>';P=null;return}
 if(fbEp!==null&&fbEp!=='mine'&&!L.some(e=>e.n===fbEp))fbEp=null;
 if(fbEp===null&&canW()&&fbLast&&L.some(e=>e.n===fbLast[0])){fbEp=fbLast[0];fbSt[fbEp]=fbLast[1]}
 if(fbEp===null)fbEp=hasMine?'mine':(EP.find(e=>D(e.pub)>=today)||EP[0]).n;
 const e=isEp(),st=e&&stageOf(e),w=!!e&&canW();
 P=w?{ep:e.n,stage:st}:null;if(P&&!epv)try{localStorage.setItem('em24_fb',JSON.stringify(fbLast=[e.n,st]))}catch(x){}
 const head=(g,k)=>ptag((A[g.n]||{})[roleOf(k)]);
 let body='';
 if(e)body=`<div class="tabs" role="group" aria-label="차수 고르기">${epTabs(e).map((k,i,l)=>`${!DOCS[k]&&DOCS[l[i-1]]?'<span>피드백</span>':''}<button type="button" data-s="${k}" aria-pressed="${k===st}" class="${wrote(e.n,k)?'has':''}">${fname(e,k)}</button>`).join('')}</div>
  ${st==='src'?epLinks(e):''}
  ${w?`<div class="pf">${TOPF[st]?`<button type="button" class="btn plf" data-pick><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 10.5v-8M4.8 5.5 8 2.3l3.2 3.2M2.5 10v2.5a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V10"/></svg>${TOPF[st]}</button>`:''}<div id="pg"></div><div id="pend"></div></div>`:view1(blocks(e.n,st))||(st==='src'&&LK.some(x=>x.ep===e.n)?'':`<p class="empty">아직 올라온 ${DOCS[st]||'피드백'}${st==='src'?'가':'이'} 없어요.</p>`)}`;
 else{const gs=[];L.forEach(g=>{fstages(g).forEach(k=>{const h=view1(blocks(g.n,k));if(h)gs.push(`<section class="fbg"><h2><button type="button" data-f="${g.n}" data-s="${k}">${g.n} ${fname(g,k)}</button>${head(g,k)}${fdLink(g.n)}</h2>${h}</section>`)})});
  body=gs.join('')||`<p class="empty">맡은 회차에 올라온 피드백이 아직 없어요.</p>`}
 $('v-fb').innerHTML=(epv?'':`<div class="pills" role="group" aria-label="회차 고르기">${hasMine?`<button type="button" data-f="mine" aria-pressed="${fbEp==='mine'}">내 회차</button>`:''}${L.map(g=>`<button type="button" data-f="${g.n}" aria-pressed="${fbEp===g.n}">${g.n}</button>`).join('')}</div>`)+(e?epHead(e):'')+body;
 if(P)paint();
}
// 쓰는 동안 내용이 있는 차수 표시만 고친다
function counts(){if(tab==='fb'&&me)V.querySelectorAll('.tabs [data-s]').forEach(b=>b.classList.toggle('has',wrote(fbEp,b.dataset.s)))}
const view1=l=>!l.some(real)?'':l.filter(x=>media(x)?x.img:x.body.trim()).map(x=>blk(x)).join('');

// ── 쓰기 ──
const list=()=>P?blocks(P.ep,P.stage):[];
const elOf=id=>$('pg')&&$('pg').querySelector(`[data-id="${id}"]`), txOf=id=>elOf(id)?.querySelector('.tx');
const textOf=t=>t.textContent.replace(/\n$/,'');
let lastId=0;
const mk=o=>({id:lastId=Math.max(lastId+1,Date.now()*1000+Math.floor(Math.random()*1000)),...P,src:'내부',kind:'text',body:'',pin:false,img:null,author:me.name,created_at:new Date().toISOString(),done_by:null,done_at:null,pos:0,...o});
// 바뀐 블록만 다시 만들어서 사진이 깜빡이지 않게 한다
function paint(id,at){
 if(!list().length)FB.push(mk({ghost:true,pos:1}));
 const old=new Map([...$('pg').children].map(n=>[+n.dataset.id,n]));
 $('pg').replaceChildren(...list().map(x=>{const h=blk(x,1);let n=old.get(x.id);
  if(!n||n._h!==h||x.kind!=='file'&&textOf(n.querySelector('.tx'))!==x.body){const t=document.createElement('template');t.innerHTML=h;n=t.content.firstChild;n._h=h}return n}));
 if(id)putCaret(id,at);
}
function putCaret(id,at=0){const t=txOf(id);if(!t){elOf(id)?.querySelector('a')?.focus();return}t.focus({preventScroll:true});
 let n=at<0?Infinity:at;const r=document.createRange(),k=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);let c,l=null;
 while(c=k.nextNode()){l=c;if(n<=c.length)break;n-=c.length}
 l?r.setStart(l,Math.min(n,l.length)):r.setStart(t,0);r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r);
 t.scrollIntoView({block:'nearest'})}
function offs(t){const s=getSelection();if(!s.rangeCount)return[0,0];const r=s.getRangeAt(0),q=document.createRange();q.selectNodeContents(t);q.setEnd(r.startContainer,r.startOffset);const a=q.toString().length;return[a,a+r.toString().length]}
// i번째 앞에 끼울 위치값. 틈이 너무 좁아지면 전부 다시 매긴다
function slot(l,i){const a=l[i-1],b=l[i];if(!a&&!b)return 1;if(!b)return a.pos+1;if(!a)return b.pos-1;
 if(b.pos-a.pos>1e-6)return(a.pos+b.pos)/2;l.forEach((x,j)=>{x.pos=j<i?j:j+1;touch(x)});return i}
function add(i,o){const x=mk({...o});x.pos=slot(list(),i);FB.push(x);if(!x.up)touch(x);return x}
function drop(x){FB=FB.filter(v=>v!==x);dirty.delete(x.id);if(!x.ghost)gone.add(x.id);sched()}
function touch(x){if(x.ghost){delete x.ghost;elOf(x.id)?.classList.remove('gh')}dirty.add(x.id);sched()}

// 되돌리기: 페이지 통째로 기억한다
let hist=[],redo=[],typed={};
const shot=()=>({p:P,l:list().map(x=>({...x})),f:+(document.activeElement.closest?.('.bk')||{dataset:{}}).dataset.id||0});
const snap=()=>{hist.push(shot());if(hist.length>80)hist.shift();redo=[];typed={}};
function undo(from,to){let s;while((s=from.pop())&&(s.p.ep!==P.ep||s.p.stage!==P.stage));if(!s)return;
 to.push(shot());typed={};const keep=new Set(s.l.map(x=>x.id));list().filter(x=>!keep.has(x.id)).forEach(drop);
 s.l.forEach(o=>{const x=byId(o.id);
  if(!x){if(DONEUP[o.id]){o.img=DONEUP[o.id];delete o.up}gone.delete(o.id);FB.push(o);if(!o.ghost&&!o.up)touch(o)}
  else if(['kind','body','src','pin','pos'].some(k=>x[k]!==o[k])){if(o.body!==x.body&&norm(o.body)===norm(x.body))NOTC.add(o.id);Object.assign(x,{kind:o.kind,body:o.body,src:o.src,pin:o.pin,pos:o.pos});touch(x)}});
 const f=byId(s.f)?s.f:list()[0]?.id;paint(f,-1)}

// 저장: 바뀐 블록만 모아서 보낸다. 실패하면 남겨 두고 다시 보낸다
let svT,svP=null,svBad=0;
const sched=(ms=700)=>{clearTimeout(svT);svT=setTimeout(flush,ms)};
function flush(ka){
 clearTimeout(svT);ka=ka===true;
 if(svP&&!ka)return svP.then(ok=>ok&&(dirty.size||gone.size)?flush():ok);
 const rows=FB.filter(x=>dirty.has(x.id)&&(!media(x)||x.img)).slice(0,200),del=[...gone].slice(0,200);
 if(!rows.length&&!del.length)return Promise.resolve(true);
 rows.forEach(x=>{dirty.delete(x.id);busy.add(x.id)});del.forEach(i=>{gone.delete(i);busy.add(i)});
 const free=()=>{rows.forEach(x=>busy.delete(x.id));del.forEach(i=>busy.delete(i));if(svP===p)svP=null};
 const p=call('fb_save',{rows:rows.map(({id,ep,stage,kind,src,body,pin,pos,img,done_at})=>({id,ep,stage,kind,src,body,pin,pos,img,done:!!done_at})),del},ka)
  .then(()=>{free();if(svBad){svBad=0;say('저장했어요')}counts();if(dirty.size||gone.size)sched(200);return true},
   e=>{free();rows.forEach(x=>{if(byId(x.id))dirty.add(x.id)});del.forEach(i=>{if(!byId(i))gone.add(i)});fail(e);if(e.message!=='auth'&&++svBad<8)sched(3000*svBad);return false});
 if(!ka)svP=p;return p}
addEventListener('pagehide',()=>flush(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush(true)});
addEventListener('beforeunload',e=>{if((svBad&&(dirty.size||gone.size))||FB.some(x=>x.up))e.preventDefault()});

// 사진: 줄여서 JPG로 올린다. 올라가는 동안에도 자리는 바로 보인다
let upQ=Promise.resolve();
async function shrink(file){
 let b=file;
 if(file.type!=='image/gif'){
  const u=URL.createObjectURL(file),im=new Image();im.src=u;
  try{await im.decode()}finally{URL.revokeObjectURL(u)}
  const k=Math.min(1,2400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
  b=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));if(!b)throw Error('img')}
 else if(b.size>6e6)throw Object.assign(Error('save'),{text:'GIF는 6MB까지 올릴 수 있어요'});
 return new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.onerror=()=>j(Error('img'));f.readAsDataURL(b)})}
const isPic=f=>f.type.startsWith('image/')&&!/svg|photoshop|tiff/.test(f.type)||/\.(heic|heif)$/i.test(f.name);
const sendFile=async(f,on)=>{const j=await call('file_add',{dir:'src',name:f.name,size:f.size});await putFile(j.url,f,on);return j.path};
function addFiles(files,i){
 const fs=[...files].filter(f=>f.size),big=fs.find(f=>!isPic(f)&&f.size>50*1024*1024);
 if(big)return say('파일은 하나에 50MB까지 올릴 수 있어요. 더 큰 파일은 링크로 넣어 주세요',1);
 if(!fs.length)return say('폴더는 올릴 수 없어요. 파일을 넣어 주세요',1);
 snap();let l=list();const c=l[i-1];
 // 빈 줄에 넣으면 그 줄 자리에 들어간다
 if(c&&!media(c)&&!c.body.trim()){i--;drop(c)}
 fs.forEach((f,j)=>{const pic=isPic(f),x=add(i+j,pic?{kind:'img',up:true,blob:URL.createObjectURL(f)}:{kind:'file',up:true,body:f.name.slice(0,200)});
  upQ=upQ.then(async()=>{
   try{say(pic?'사진 올리는 중':'파일 올리는 중');const path=pic?(await call('img_add',{data:await shrink(f)})).path:await sendFile(f,p=>{const n=elOf(x.id)?.querySelector('em');if(n)n.textContent=p+'%'});
    DONEUP[x.id]=path;URLS[path]={u:x.blob||URL.createObjectURL(f),at:Infinity};
    const v=byId(x.id);if(v){v.img=path;delete v.up;touch(v);const n=elOf(v.id);if(n&&pic){n.classList.remove('up');n._h=blk(v,1)}else if(n)paint()}say('올렸어요')}
   catch(e){const v=byId(x.id);if(v){v.ghost=true;drop(v);elOf(v.id)?.remove();if(P&&!list().length)paint()}
    if(e.message==='auth')fail(e);else say(e.text||(pic?'이 사진은 올리지 못했어요. JPG나 PNG로 다시 넣어 주세요':'파일을 올리지 못했어요. 잠시 후 다시 넣어 주세요'),1)}})});
 // 아래에 이어서 쓸 줄을 둔다
 l=list();let n=l[i+fs.length];if(!n)n=add(l.length,{});paint(n.id,0)}

// 줄 메뉴와 / 메뉴
const fm=document.createElement('div');fm.className='pop';fm.hidden=true;fm.setAttribute('role','dialog');document.body.append(fm);
let mn=null; // 열린 메뉴 {el, items, slash, i}
function closeMenu(back){if(!mn)return;const o=mn;mn=null;fm.hidden=true;o.el.setAttribute?.('aria-expanded','false');if(back&&!o.slash)o.el.focus({preventScroll:true})}
function openMenu(el,label,items,slash,head=''){closeMenu();mn={el,items,slash,i:0};fm.setAttribute('aria-label',label);
 fm.innerHTML=head+items.map((o,i)=>`<button type="button" data-i="${i}" class="${o.cls||''}${slash&&!i?' on':''}">${o.t}${o.on?'<span aria-label="선택됨">✓</span>':''}</button>`).join('');fm.hidden=false;
 if(!slash)el.setAttribute('aria-expanded','true');
 placeMenu();
 if(!slash)fm.querySelector('button').focus({preventScroll:true})}
function placeMenu(){const r=mn.el.getBoundingClientRect(),h=fm.offsetHeight;mn.y=r.top;fm.style.left=Math.max(8,Math.min(r.left,innerWidth-208))+'px';
 fm.style.top=Math.max(8,r.bottom+4+h>innerHeight?r.top-4-h:r.bottom+4)+'px'}
fm.addEventListener('pointerdown',e=>{if(mn&&mn.slash)e.preventDefault()});
fm.onclick=e=>{const b=e.target.closest('button');if(b&&mn){const o=mn.items[b.dataset.i];closeMenu(1);o.f()}};
fm.onkeydown=e=>{if(e.key==='Escape')return closeMenu(1);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const l=[...fm.querySelectorAll('button')];l[(l.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+l.length)%l.length].focus()}};
document.addEventListener('pointerdown',e=>{if(mn&&!fm.contains(e.target)&&!mn.el.contains(e.target))closeMenu()});
addEventListener('scroll',e=>{if(mn&&e.target!==fm&&Math.abs(mn.el.getBoundingClientRect().top-mn.y)>4)mn.slash&&mn.el.isConnected?placeMenu():closeMenu()},true);
const turn=(x,kind)=>{x.kind=kind;if(kind!=='todo')x.pin=false;touch(x)};
function move(x,i){const l=list().filter(v=>v!==x);snap();x.pos=slot(l,i);touch(x);paint()}
function lineMenu(el){const x=byId(el.closest('.bk').dataset.id),l=list(),i=l.indexOf(x),go=f=>()=>{snap();f();touch(x);paint(x.id,-1)};
 openMenu(el,'줄 메뉴',[
  ...(x.kind==='text'&&item(x)&&x.body.trim()?[{t:KSV('<path d="m3 8.5 3.3 3.3L13 5"/>')+(x.done_at?'반영 취소':'반영 완료'),f:()=>setDone(x,!x.done_at)}]:[]),
  ...(x.kind==='todo'?[{t:KSV('<path d="m8 2.5 1.7 3.5 3.8.5-2.8 2.7.7 3.8L8 11.2 4.6 13l.7-3.8L2.5 6.5 6.3 6z"/>')+(x.pin?'중요 해제':'중요'),f:go(()=>x.pin=!x.pin)}]:[]),
  ...(media(x)?[]:['todo','text','h'].filter(k=>k!==x.kind).map(k=>({t:KI[k]+FT[k]+'로 바꾸기',f:go(()=>turn(x,k))}))),
  {t:KI.file+'파일 첨부',f:()=>pickFor(x.id)},
  ...(i?[{t:KSV('<path d="M8 13V3M4 7l4-4 4 4"/>')+'위로',f:()=>move(x,i-1)}]:[]),...(i<l.length-1?[{t:KSV('<path d="M8 3v10M4 9l4 4 4-4"/>')+'아래로',f:()=>move(x,i+1)}]:[]),
  {t:KSV('<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5"/>')+'지우기',cls:'bad',f:()=>{snap();drop(x);const n=list()[Math.max(0,i-1)];paint(n&&n.id,-1)}}],0,`<div class="edh">${esc(x.author)} · ${kst(x.created_at)}</div>`)}
// 빈 줄을 누르면 뜨는 메뉴. 고르지 않고 그냥 쓰면 닫히고 글이 된다
const KSV=p=>`<svg class="ki" viewBox="0 0 16 16" aria-hidden="true">${p}</svg>`,KI={file:KSV('<path d="M11 5v5.75a3 3 0 0 1-6 0V4.5a2 2 0 0 1 4 0v6a1 1 0 0 1-2 0V5"/>'),todo:KSV('<rect x="2.5" y="2.5" width="11" height="11" rx="2"/><path d="m5.2 8.2 2 2 3.6-4.2"/>'),text:KSV('<path d="M2.5 4h11M2.5 8h11M2.5 12h6.5"/>'),h:KSV('<path d="M4 3v10M12 3v10M4 8h8"/>'),link:KSV('<path d="M6.8 9.2a2.6 2.6 0 0 0 3.7 0l2.2-2.2A2.6 2.6 0 0 0 9 3.3l-.9.9M9.2 6.8a2.6 2.6 0 0 0-3.7 0L3.3 9A2.6 2.6 0 0 0 7 12.7l.9-.9"/>')};
const KM=['file','todo','text','h'],FN={...FT,file:'파일 첨부'};
const kindIt=x=>k=>({t:KI[k]+FN[k],f:()=>{if(x.body||k!==x.kind&&k!=='file'){snap();x.body='';k==='file'?touch(x):turn(x,k)}paint(x.id,0);if(k==='file')pickFor(x.id)}});
function pickMenu(x){if(!x||x.kind!=='text'||x.body)return;openMenu(elOf(x.id),'넣기',KM.map(kindIt(x)),1);mn.i=-1;fm.querySelector('.on').classList.remove('on')}
function slashMenu(x,q){const it=KM.filter(k=>!q||FN[k].replace(/ /g,'').includes(q)).map(kindIt(x));
 it.length?openMenu(elOf(x.id),'넣기',it,1):closeMenu()}

const V=$('v-fb'),ctx=t=>{const t2=t.closest?.('#pg .tx');return t2&&{t:t2,x:byId(t2.closest('.bk').dataset.id)}};
V.addEventListener('beforeinput',e=>{const c=ctx(e.target);if(!c)return;
 if(e.inputType==='historyUndo'||e.inputType==='historyRedo'){e.preventDefault();return e.inputType==='historyUndo'?undo(hist,redo):undo(redo,hist)}
 const n=Date.now();if(typed.id!==c.x.id||n-typed.at>1200)snap();typed={id:c.x.id,at:n}});
V.addEventListener('input',e=>{const c=ctx(e.target);if(!c)return;const {t,x}=c;x.body=textOf(t).slice(0,BMAX);touch(x);t.classList.toggle('mt',!x.body);
 const s=/^\/(\S{0,8})$/.exec(x.body);if(s&&x.kind!=='img')slashMenu(x,s[1]);else if(mn&&mn.slash)closeMenu();
 if(e.isComposing||x.kind==='img')return;
 const k=/^#{1,3} $/.test(x.body.replace(/\u00a0/g,' '))?'h':/^\[ ?\] $/.test(x.body.replace(/\u00a0/g,' '))?'todo':'';if(k){snap();x.body='';turn(x,k);return paint(x.id,0)}
 // 띄어쓰면 바로 바꾼다. 뒤에 '원'이나 '정도'가 붙을 수 있는 말은 다음 띄어쓰기까지 기다린다
 if(e.data===' '){const [a]=offs(t),p=x.body.slice(0,a).replace(/\u00a0/g,' '),q=/([분초]|(^|\D)[1-9]\d{3})\s$/.test(p)?p:tc(x,p);
  if(q!==p){const rest=x.body.slice(a);snap();x.body=(q+rest).slice(0,BMAX);touch(x);t.innerHTML=rich(x.body);putCaret(x.id,q.length)}}});
V.addEventListener('focusout',e=>{const c=ctx(e.target);if(!c||!c.x)return;const {t,x}=c,v=tc(x,x.body);if(v!==x.body){snap();x.body=v;touch(x)}const h=rich(x.body);if(t.innerHTML!==h)t.innerHTML=h;const n=elOf(x.id);if(n)n._h=blk(x,1);if(mn&&mn.slash)closeMenu()});
V.addEventListener('keydown',e=>{
 if(e.isComposing||e.keyCode===229||!P)return;const mod=e.ctrlKey||e.metaKey;
 if(mod&&!e.altKey&&/^[zy]$/i.test(e.key)&&e.target.closest('#pg')&&!e.target.matches('.cmi')){e.preventDefault();return e.shiftKey||/y/i.test(e.key)?undo(redo,hist):undo(hist,redo)}
 if(e.target.matches('.zm,.fl')&&(e.key==='Backspace'||e.key==='Delete')){e.preventDefault();const x=byId(e.target.closest('.bk').dataset.id),i=list().indexOf(x);snap();drop(x);const n=list()[Math.max(0,i-1)];return paint(n&&n.id,-1)}
 const c=ctx(e.target);if(!c)return;const {t,x}=c;
 if(mn&&mn.slash){const b=[...fm.querySelectorAll('button')];
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();mn.i=e.key==='ArrowDown'?(mn.i+1)%b.length:mn.i>0?mn.i-1:b.length-1;return b.forEach((n,i)=>n.classList.toggle('on',i===mn.i))}
  if(e.key==='Enter'&&mn.i>=0){e.preventDefault();return b[mn.i].click()}if(e.key==='Escape')return closeMenu()}
 const l=list(),i=l.indexOf(x),[a,z]=offs(t),b=x.body;
 if(e.key==='Enter'&&!e.shiftKey&&!mod){e.preventDefault();snap();
  if(!b&&x.kind!=='text'&&x.kind!=='img'){turn(x,'text');return paint(x.id,0)}
  if(!a&&!z&&b&&x.kind!=='img'){add(i,{src:x.src,kind:x.kind});return paint(x.id,0)}
  if(x.kind==='img'){const n=add(i+1,{});return paint(n.id,0)}
  x.body=tc(x,b.slice(0,a));touch(x);const n=add(i+1,{src:x.src,kind:x.kind==='todo'?'todo':'text',body:b.slice(z)});return paint(n.id,0)}
 if(e.key==='Backspace'&&!a&&!z&&!mod){
  if(x.kind==='img')return;e.preventDefault();
  if(x.kind!=='text'){snap();turn(x,'text');return paint(x.id,0)}
  const p=l[i-1];if(!p){if(!b&&l[1]){snap();drop(x);paint(l[1].id,0)}return}
  if(media(p)){if(b)return;snap();drop(x);return paint(p.id,-1)}
  snap();const n=p.body.length;p.body=(p.body+b).slice(0,BMAX);touch(p);drop(x);return paint(p.id,n)}
 if((e.key==='ArrowUp'||e.key==='ArrowDown')&&!e.shiftKey&&!mod){
  const up=e.key==='ArrowUp',r=getSelection().getRangeAt(0).getClientRects()[0],q=t.getBoundingClientRect();
  if(r&&b&&(up?r.top-q.top>14:q.bottom-r.bottom>14))return;
  let j=i+(up?-1:1);while(l[j]&&l[j].kind==='file')j+=up?-1:1;const n=l[j];if(n){e.preventDefault();putCaret(n.id,Math.min(a,n.body.length))}}});
function putText(text,c){
 // 붙여넣은 글의 [ ]는 체크리스트로, 체크리스트 안에 넣으면 줄마다 체크리스트로 나눈다
 const BOX=/^(?:[-•*]\s+)?\[[ xX]?\]\s+/,td=c&&c.x.kind==='todo';
 const ls=text.replace(/\r/g,'').split('\n').map(s=>s.trim()).filter(Boolean).map(s=>{const k=td||BOX.test(s)?'todo':'text';return{kind:k,body:(k==='todo'?s.replace(BOX,'').replace(/^[-•*]\s+/,''):s)}}).map(o=>({...o,body:tc({...P,...o},o.body).slice(0,BMAX)})).filter(o=>o.body);if(!ls.length)return;
 if(c&&(ls.length<2||c.x.kind==='img')){document.execCommand('insertText',false,ls.map(o=>o.body).join(' '));return}
 snap();let i,src='내부',rest='';
 if(c){const [a,z]=offs(c.t),b=c.x.body,o=ls.shift();i=list().indexOf(c.x)+1;src=c.x.src;rest=b.slice(z);c.x.body=(b.slice(0,a)+o.body).slice(0,BMAX);if(!b&&c.x.kind==='text')c.x.kind=o.kind;touch(c.x)}
 else{const l=list(),e=l[l.length-1];if(e&&!e.body&&!media(e))drop(e);i=list().length}
 let n;ls.forEach((o,j)=>n=add(i+j,{src,...o}));const at=n.body.length;n.body=(n.body+rest).slice(0,BMAX);paint(n.id,at)}
// 줄 밖에서 붙여넣어도 맨 아래에 들어간다
document.addEventListener('paste',e=>{if(tab!=='fb'||!P||!me||document.querySelector('dialog[open]'))return;const c=ctx(e.target);if(!c&&typing())return;
 const d=e.clipboardData,fs=[...d.files],t=d.getData('text/plain');e.preventDefault();
 if(fs.length&&(!t.trim()||fs.some(f=>f.name===t.trim())))addFiles(fs,c?list().indexOf(c.x)+1:list().length);else putText(t,c)});
async function setDone(x,on){const old=[x.done_by,x.done_at],set=(a,b)=>{const v=byId(x.id);if(v){v.done_by=a;v.done_at=b}draw()};
 set(...(on?[me.name,new Date().toISOString()]:[null,null]));say('저장 중');
 try{await flush();await call('fb_done',{id:x.id,done:on});say(on?'반영 완료로 표시했어요':'다시 열었어요')}catch(err){set(...old);fail(err)}}
V.addEventListener('change',e=>{const c=e.target.closest('[data-done]');if(!c)return;const x=byId(c.closest('.bk').dataset.id);
 if(x.ghost||!x.body.trim()){c.checked=false;return}setDone(x,c.checked)});
V.addEventListener('input',e=>{if(cm&&e.target.matches('.cmi'))cm.t=e.target.value});
V.addEventListener('keydown',e=>{if(!e.target.matches('.cmi')||e.isComposing)return;if(e.key==='Enter'){e.preventDefault();sendCm()}else if(e.key==='Escape'){cm=null;drawFb()}});
V.addEventListener('click',e=>{
 const a=e.target.closest('#pg a');if(a){e.preventDefault();open(a.href,'_blank','noopener');return}
 const b=e.target.closest('button');
 if(!b){const c=P&&ctx(e.target);if(c)return pickMenu(c.x);if(e.target.id==='pend'&&P){const l=list();let n=l[l.length-1];if(n&&!n.body&&!media(n))putCaret(n.id);else{snap();n=add(l.length,{src:n?n.src:'내부'});paint(n.id,0)}pickMenu(n)}return}
 const d=b.dataset;
 if(d.f||d.s){flush();if(d.f)fbEp=d.f;if(d.s)fbSt[fbEp]=d.s;hist=[];redo=[];drawFb();if(d.f&&d.s)scrollTo(0,0)}
 else if('cm' in d){const id=+b.closest('.bk').dataset.id;cm=cm&&cm.id===id?null:{id,t:''};drawFb();V.querySelector('.cmi')?.focus({preventScroll:true})}
 else if('pick' in d)pickFor()
 else if('cmsend' in d)sendCm();
 else if(d.cmdel)call('fb_cmt_del',{id:+d.cmdel}).then(j=>{CM=j.comments;say('코멘트를 지웠어요');if(tab==='fb'&&me)drawFb()},fail);
 else if('zoom' in d){$('lbi').src=b.querySelector('img').src;$('lb').showModal()}
 else if('src' in d){const x=byId(b.closest('.bk').dataset.id);mn&&mn.el===b?closeMenu(1):openMenu(b,'누구 피드백',Object.keys(SRC).map(s=>({t:`<span class="tg ${SRC[s]}">${s}</span>`,on:s===x.src,f:()=>{snap();x.src=s;touch(x);paint(x.id,-1)}})))}
 else if(b.matches('.hdl')&&!e.detail)lineMenu(b)});
const lb=document.createElement('dialog');lb.id='lb';lb.setAttribute('aria-label','사진 크게 보기');lb.innerHTML='<img id="lbi" alt=""><button type="button" class="btn" autofocus>닫기</button>';document.body.append(lb);lb.onclick=()=>lb.close();
// 서명 주소가 만료돼서 사진이 안 뜨면 새 주소를 한 번 받아온다
let imT=0;V.addEventListener('error',e=>{if(e.target.tagName!=='IMG'||Date.now()-imT<6e4||!me||typing())return;imT=Date.now();URLS={};session()},true);

// 줄 옮기기(손잡이 끌기)와 파일 끌어다 놓기. 들어갈 자리를 파란 선으로 보여준다
const mark=(n,i)=>{document.querySelectorAll('.bk.da,.bk.db').forEach(v=>v.classList.remove('da','db'));if(n===null)return;const c=[...$('pg').children];if(c[i])c[i].classList.add('da');else c[c.length-1]?.classList.add('db')};
const gap=y=>{const c=[...$('pg').children],i=c.findIndex(n=>{const r=n.getBoundingClientRect();return y<r.top+r.height/2});return i<0?c.length:i};
let hd=null;
// 눌러서 고르기
let pickAt=null;const pickFor=id=>{pickAt=[P.ep,P.stage,id];pick2.value='';pick2.click()};const pick2=document.createElement('input');pick2.type='file';pick2.multiple=true;pick2.hidden=true;document.body.append(pick2);
pick2.onchange=()=>{if(pick2.files.length&&P&&pickAt&&P.ep===pickAt[0]&&P.stage===pickAt[1])addFiles(pick2.files,pickAt[2]?secAt(pickAt[2]):dzAt())};
const dzOn=on=>V.classList.toggle('fdrag',on);
// 기획안은 줄 밖에 놓으면 맨 위 파일 자리로 간다
const dropAt=e=>TOPF[P.stage]&&!e.target.closest?.('#pg')?dzAt():gap(e.clientY);
V.addEventListener('pointerdown',e=>{const h=e.target.closest('.hdl');if(!h||e.button)return;e.preventDefault();hd={h,y:e.clientY,on:false,i:0,open:!!mn&&mn.el===h};h.setPointerCapture(e.pointerId)});
V.addEventListener('pointermove',e=>{if(!hd)return;if(!hd.on&&Math.abs(e.clientY-hd.y)<5)return;if(!hd.on){hd.on=true;closeMenu();hd.h.closest('.bk').classList.add('mv')}
 if(e.clientY<60)scrollBy(0,-12);else if(e.clientY>innerHeight-60)scrollBy(0,12);hd.i=gap(e.clientY);mark(1,hd.i)});
const endMv=ok=>{if(!hd)return;const o=hd;hd=null;mark(null);o.h.closest('.bk')?.classList.remove('mv');if(!ok)return;
 if(!o.on)return o.open?closeMenu(1):lineMenu(o.h);
 const x=byId(o.h.closest('.bk').dataset.id),i=list().indexOf(x);if(o.i!==i&&o.i!==i+1)move(x,o.i>i?o.i-1:o.i)};
V.addEventListener('pointerup',()=>endMv(true));V.addEventListener('pointercancel',()=>endMv(false));
// 쓸 수 없는 화면에 놓으면 브라우저가 파일을 열어 버리지 않게 막기만 한다
const hasF=e=>{if(tab!=='fb'||!me||![...e.dataTransfer.types].includes('Files'))return false;if(P)return true;e.preventDefault();e.dataTransfer.dropEffect='none';return false};
document.addEventListener('dragover',e=>{if(!hasF(e))return;e.preventDefault();e.dataTransfer.dropEffect='copy';dzOn(true);mark(1,dropAt(e))});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget&&P&&$('pg')){mark(null);dzOn(false)}});
document.addEventListener('drop',e=>{if(!hasF(e))return;e.preventDefault();const i=dropAt(e);mark(null);dzOn(false);addFiles(e.dataTransfer.files,i)});

// ───── 편집 가이드 ─────
// 허용한 태그만 남긴다. 저장할 때, 받아올 때, 붙여넣을 때 모두 거친다
const TAGS='P H3 UL OL LI B A BR TABLE THEAD TBODY TR TH TD'.split(' '),CLS=['bl','ck','nt','star','dim','small'];
const GFILE=/^gd\/[0-9a-f-]{36}\.[a-z0-9]{1,10}$/;
function cleanHtml(html){
 const src=new DOMParser().parseFromString(String(html??''),'text/html').body,out=document.createElement('div');
 const walk=(from,to)=>from.childNodes.forEach(n=>{
  if(n.nodeType===3)return void to.append(n.data.replace(/\u00a0/g,' '));
  if(n.nodeType!==1||/^(SCRIPT|STYLE|TEMPLATE|IFRAME|OBJECT|SVG|MATH|NOSCRIPT|TITLE|TEXTAREA|SELECT)$/i.test(n.tagName))return;
  // 올린 자료는 파일 주소·이름·크기만 남기고, 보이는 모양은 decoFigs가 붙인다
  if(n.tagName==='FIGURE'){if(GFILE.test(n.dataset.f||'')){const e=document.createElement('figure');e.dataset.f=n.dataset.f;e.dataset.n=(n.dataset.n||'파일').slice(0,200);e.dataset.s=String(parseInt(n.dataset.s)||0);out.append(e)}return}
  let t={STRONG:'B',DIV:'P',H1:'H3',H2:'H3',H4:'H3'}[n.tagName]||n.tagName;
  // 문단 안에 목록이나 문단이 들어 있으면 겉 문단은 벗긴다. 칸과 목록 안의 문단도 벗긴다
  if(t==='P'&&(n.querySelector('p,div,ul,ol,table,h1,h2,h3,h4,figure')||to.closest('li,td,th,p,h3')))t='';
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
// 저장할 때 보내는 must·concept은 예전 위쪽 두 칸 자리. 지금은 비워 둔다(서버가 빈 목록을 받는다)
let gEd=null,gRev=null;
function setGuide(g){if(!g)GF={};g=g||{rev:0};
 // 서명 주소는 12시간짜리라 6시간이 지나면 새 것으로 바꾼다
 Object.entries(g.files||{}).forEach(([p,u])=>{if(!GF[p]||Date.now()-GF[p].at>216e5)GF[p]={u,at:Date.now()}});
 G={rev:g.rev,sections:g.rev&&g.rev===G.rev?G.sections:(g.sections||[]).map(s=>({t:s.t,open:!!s.open,h:cleanHtml(s.h)}))};decoFigs()}
// ── 올린 자료(사진·파일) ──
let GF={},upN=0;
const GMAX=50*1048576,sizeT=n=>n<1048576?Math.max(1,Math.round(n/1024))+'KB':(n/1048576).toFixed(n<10485760?1:0)+'MB';
const figOf=o=>`<figure data-f="${o.f}" data-n="${esc(o.n)}" data-s="${o.s}"></figure>`;
const CLIP='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.25 1.75h-5v12.5h7.5v-10z"/><path d="M9.25 1.75v2.5h2.5"/></svg>';
function decoFigs(){
 $('v-guide').querySelectorAll('figure[data-f]').forEach(x=>{const {f,n,s}=x.dataset,u=(GF[f]||{}).u||'',ed=!!x.closest('.ge'),pic=/\.(jpg|jpeg|png|webp|gif)$/.test(f);
  const down=u.startsWith('http')?u+'&download='+encodeURIComponent(n):u;
  if(x.dataset.on){if(x.dataset.u!==u){x.dataset.u=u;x.querySelector('a').href=down;const i=x.querySelector('img');if(i)i.src=u}return}
  x.dataset.on=1;x.dataset.u=u;x.className=pic?'gfg pic':'gfg';if(ed){x.contentEditable='false';x.draggable=true}
  x.innerHTML=(pic?`<button type="button" class="zm" data-gz aria-label="${esc(n)} 크게 보기"><img src="${esc(u)}" alt="${esc(n)}" loading="lazy" draggable="false"></button>`:'')
   +`<div class="gfr"><a href="${esc(down)}" download="${esc(n)}">${pic?'':CLIP}<span>${esc(n)}</span><small>${sizeT(+s)}</small></a>${ed?'<button type="button" class="btn sm txt warn" data-g="frm">지우기</button>':''}</div>`});
 // 고칠 때는 자료 사이와 끝에 글을 쓸 줄을 둔다. 빈 줄은 저장할 때 빠진다
 $('v-guide').querySelectorAll('#gsecs .ge>figure').forEach(x=>{const n=x.nextElementSibling;if(!n||n.nodeName==='FIGURE')x.insertAdjacentHTML('afterend','<p><br></p>')});
}
// 놓을 자리: 항목(i)과 그 안에서 몇 번째 앞(k)인지. 마지막 항목보다 아래면 '편집 자료' 항목에 쌓는다
const gSecs=()=>[...$('v-guide').querySelectorAll('details.tg2,.gsec')],gBody=x=>x.matches('.gsec')?x.querySelector('.ge'):x.open?x.querySelector(':scope>div'):null;
const GNEW='편집 자료';
function gAt(y){const l=gSecs();let i=l.findIndex(x=>y<x.getBoundingClientRect().bottom);if(i<0)return{i:-1,k:1e4};
 const b=gBody(l[i]);if(!b)return{i,k:1e4};const c=[...b.children],k=c.findIndex(n=>{const r=n.getBoundingClientRect();return y<r.top+r.height/2});return{i,k:k<0?1e4:k}}
function gMark(o){document.querySelectorAll('.gda,.gdb').forEach(x=>x.classList.remove('gda','gdb'));if(!o)return;
 const l=gSecs(),x=l[o.i<0?l.length-1:o.i];if(!x)return;const b=o.i<0?null:gBody(x),c=b&&b.children;
 if(!c||!c.length)x.classList.add('gdb');else if(c[o.k])c[o.k].classList.add('gda');else c[c.length-1].classList.add('gdb')}
// 고치는 화면이면 그 자리에 넣고, 보는 화면이면 바로 저장한다
function edSec(i){if(i>=0&&$('gsecs').children[i])return $('gsecs').children[i];
 const l=[...$('gsecs').children],x=l.find(v=>v.querySelector('input').value.trim()===GNEW);if(x)return x;
 $('gsecs').insertAdjacentHTML('beforeend',secEd({t:GNEW,h:'',open:true}));return $('gsecs').lastElementChild}
async function gPut(html,at,title){
 if(gEd){const b=edSec(at.i).querySelector('.ge'),d=document.createElement('div');d.innerHTML=html;const c=b.children[at.k]||null;[...d.childNodes].forEach(n=>b.insertBefore(n,c));gEd.dirty=true;return decoFigs()}
 for(let n=0;;n++){
  const secs=G.sections.map(s=>({...s}));let i=title==null?-1:secs[at.i]&&secs[at.i].t===title?at.i:secs.findIndex(s=>s.t===title);
  if(i<0)i=secs.findIndex(s=>s.t===GNEW);if(i<0)i=secs.push({t:GNEW,open:true,h:''})-1;
  const d=document.createElement('div'),e=document.createElement('div');d.innerHTML=secs[i].h;e.innerHTML=html;const c=d.children[at.k]||null;[...e.childNodes].forEach(x=>d.insertBefore(x,c));secs[i].h=d.innerHTML;
  try{const j=await call('guide_save',{rev:G.rev,must:[],concept:[],sections:secs});gOpen[secs[i].t]=true;setGuide(j.guide);draw();return}
  // 그 사이 다른 사람이 저장했으면 최신 내용을 받아서 다시 얹는다
  catch(x){if(x.status!==409||n>3)throw x;setGuide((await call('me')).guide)}}
}
function putFile(url,file,on){return new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('PUT',url);x.setRequestHeader('content-type',file.type||'application/octet-stream');x.setRequestHeader('cache-control','max-age=31536000');
 x.upload.onprogress=e=>e.lengthComputable&&on(Math.round(e.loaded/e.total*100));x.onload=()=>x.status<300?ok():no(Error('up'));x.onerror=()=>no(Error('up'));x.send(file)})}
let gQ=Promise.resolve();
function addGFiles(files,at){
 const big=files.filter(f=>f.size>GMAX),fs=files.filter(f=>f.size&&f.size<=GMAX);
 if(big.length)say(`${big[0].name}${big.length>1?` 외 ${big.length-1}개`:''}: 50MB가 넘어서 못 올려요. 드라이브에 올리고 링크로 넣어 주세요`,1);
 if(!fs.length)return;
 const ed=gEd,title=ed||at.i<0?null:(G.sections[at.i]||{}).t,ph=fs.map(f=>{const x=document.createElement('div');x.className='gup';x.contentEditable='false';x.textContent=f.name;return x});
 // 올라가는 동안 보이는 자리. 저장되는 내용에는 들어가지 않는다
 const l=gSecs(),sec=ed?edSec(at.i):l[at.i],b=sec&&gBody(sec),c=b&&b.children[at.k]||null;
 ph.forEach(x=>b?b.insertBefore(x,c):sec?sec.append(x):$('v-guide').append(x));
 upN++;gQ=gQ.then(async()=>{const done=[];
  for(const [i,f] of fs.entries()){const set=t=>ph[i].textContent=`${f.name} ${t}`;
   try{set('0%');const j=await call('file_add',{name:f.name,size:f.size});await putFile(j.url,f,p=>set(p+'%'));GF[j.path]={u:URL.createObjectURL(f),at:0};// 저장하면 서버가 준 주소로 바뀐다
   
    const o={f:j.path,n:f.name.normalize('NFC'),s:f.size};
    // 고치는 화면에서 넣은 것은 그 자리에 바로 바꿔 넣는다. 취소했으면 버린다
    if(ed){if(gEd===ed&&ph[i].isConnected){ph[i].insertAdjacentHTML('beforebegin',figOf(o));ph[i].remove();ed.dirty=true;decoFigs()}}else{done.push(o);set('100%')}}
   catch(e){ph[i].remove();if(e.message==='auth'){fail(e);break}say(e.text||`${f.name}: 올리지 못했어요. 다시 넣어 주세요`,1)}}
  if(done.length)try{await gPut(done.map(figOf).join(''),at,title);if(!gEd)say('올렸어요')}catch(e){fail(e)}
  ph.forEach(x=>x.remove())}).finally(()=>upN--)}
const gCan=()=>tab==='guide'&&canW()&&!!G.rev;
let gDrag=null;
const gType=e=>{const t=[...e.dataTransfer.types];return gDrag?'move':t.includes('Files')?'file':t.includes('text/uri-list')?'link':''};
$('v-guide').addEventListener('dragstart',e=>{const x=e.target.closest?.('.ge figure');if(x){gDrag=x;e.dataTransfer.setData('text/plain',x.dataset.n);e.dataTransfer.effectAllowed='move'}});
document.addEventListener('dragend',()=>{gDrag=null;if(tab==='guide')gMark(null)});
document.addEventListener('dragover',e=>{if(tab!=='guide'||!me)return;const t=gType(e);if(!t)return;e.preventDefault();
 if(!gCan()){e.dataTransfer.dropEffect='none';return}e.dataTransfer.dropEffect=t==='move'?'move':t==='link'?'link':'copy';gMark(gAt(e.clientY))});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget&&tab==='guide')gMark(null)});
document.addEventListener('drop',e=>{if(tab!=='guide'||!me)return;const t=gType(e);if(!t)return;e.preventDefault();gMark(null);if(!gCan())return;
 const at=gAt(e.clientY),x=gDrag;gDrag=null;
 if(t==='move'){if(!gEd||!x.isConnected)return;const b=edSec(at.i).querySelector('.ge'),c=b.children[at.k]||null;if(c!==x)b.insertBefore(x,c);gEd.dirty=true;return decoFigs()}
 if(t==='file'){const it=[...e.dataTransfer.items].filter(i=>i.kind==='file'),dir=it.some(i=>i.webkitGetAsEntry?.()?.isDirectory);
  const fs=it.filter(i=>!i.webkitGetAsEntry?.()?.isDirectory).map(i=>i.getAsFile()).filter(Boolean);
  if(dir)say('폴더는 zip으로 묶어서 넣어 주세요',1);return addGFiles(fs,at)}
 const u=e.dataTransfer.getData('text/uri-list').split(/\r?\n/).find(v=>/^https?:\/\/\S+$/i.test(v));if(!u)return;
 const a=new DOMParser().parseFromString(e.dataTransfer.getData('text/html'),'text/html').querySelector('a');
 gPut(`<p><a href="${esc(u)}" target="_blank" rel="noopener">${esc((a&&a.textContent.trim())||u)}</a></p>`,at,at.i<0?null:(G.sections[at.i]||{}).t).then(()=>{if(!gEd)say('링크를 넣었어요')},fail)});
$('v-guide').addEventListener('click',e=>{const z=e.target.closest('[data-gz]');if(z){$('lbi').src=z.querySelector('img').src;$('lb').showModal()}});
addEventListener('beforeunload',e=>{if(upN)e.preventDefault()});

// 체크 목록은 보는 화면에서만 체크박스를 붙인다
function withChecks(h){const d=document.createElement('div');d.innerHTML=h;
 d.querySelectorAll('ul.ck>li').forEach(li=>{const w=document.createElement('label'),i=document.createElement('input'),sp=document.createElement('span');i.type='checkbox';sp.append(...li.childNodes);w.append(i,sp);li.append(w)});return d.innerHTML}
const secEd=s=>`<div class="gsec" data-so="${s.open?1:''}"><div class="gsh"><input value="${esc(s.t)}" maxlength="100" placeholder="제목" aria-label="제목"><button type="button" class="btn sm txt" data-g="up" aria-label="위로">↑</button><button type="button" class="btn sm txt" data-g="down" aria-label="아래로">↓</button><button type="button" class="btn sm txt warn" data-g="rm">지우기</button></div><div class="ge" contenteditable="true" role="textbox" aria-multiline="true" aria-label="내용">${s.h||'<p><br></p>'}</div></div>`;
let gOpen={}; // 내가 펼치거나 접은 항목은 다시 그려도 그대로 둔다
$('v-guide').addEventListener('toggle',e=>{if(e.target.matches('details.tg2'))gOpen[e.target.dataset.t]=e.target.open},true);
function drawGuide(){
 if(gEd||gRev===G.rev+'|'+canW())return;gRev=G.rev+'|'+canW();
 $('v-guide').innerHTML=`<div class="gtop"><h1>편집 가이드</h1>${canW()&&G.rev?'<button type="button" class="btn" data-g="edit">수정</button>':''}</div>
 ${G.sections.map(s=>`<details class="tg2" data-t="${esc(s.t)}"${gOpen[s.t]??s.open?' open':''}><summary>${esc(s.t)}</summary><div>${withChecks(s.h)}</div></details>`).join('')}`;
 decoFigs();
}
function editGuide(){
 gEd={rev:G.rev,dirty:false};gRev=null;
 const tb=[['b','굵게'],['h','소제목'],['ul','글머리'],['ck','체크'],['a','링크'],['row','표 줄 추가'],['rdel','표 줄 삭제']];
 $('v-guide').innerHTML=`<div class="gtop"><h1>편집 가이드</h1></div>
 <div class="gbar" role="toolbar" aria-label="편집 도구">${tb.map(([k,t])=>`<button type="button" class="btn sm txt" data-g="${k}">${t}</button>`).join('')}<span class="sp"></span><button type="button" class="btn sm" data-g="cancel">취소</button><button type="button" class="btn sm pri" data-g="save">저장</button></div>
 <div id="gsecs">${G.sections.map(secEd).join('')}</div><button type="button" class="btn" data-g="add">+ 항목 추가</button>`;
 try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(e){}
 decoFigs();scrollTo(0,0);
}
const caret=()=>{const s=getSelection(),n=s.rangeCount?s.anchorNode:null,e=n&&(n.nodeType===1?n:n.parentElement);return e&&e.closest('#v-guide .ge')?e:null};
async function saveGuide(b){
 if(upN)return say('파일이 다 올라간 다음에 저장해 주세요',1);
 const secs=[...$('gsecs').children].map(x=>({t:x.querySelector('input').value.trim(),open:!!x.dataset.so,h:cleanHtml(x.querySelector('.ge').innerHTML)})).filter(s=>s.t||s.h);
 const no=secs.findIndex(s=>!s.t);if(no>=0){say('제목이 비어 있어요',1);[...$('gsecs').querySelectorAll('input')].find(i=>!i.value.trim())?.focus();return}
 const ge=$('v-guide').querySelectorAll('.ge,.gsh input');
 const lock=on=>{b.disabled=on;ge.forEach(x=>x.matches('input')?x.disabled=on:x.contentEditable=String(!on))};
 lock(true);say('저장 중');
 try{const j=await call('guide_save',{rev:gEd.rev,must:[],concept:[],sections:secs});gEd=null;setGuide(j.guide);draw();say('저장했어요')}
 catch(e){lock(false);fail(e);if(e.status===409)session()}// 취소하면 새로 저장된 내용이 보이게 받아 둔다
}
$('v-guide').addEventListener('mousedown',e=>{if(e.target.closest('.gbar button'))e.preventDefault()});// 누를 때 글자 선택이 풀리지 않게
$('v-guide').addEventListener('input',()=>{if(gEd)gEd.dirty=true});
$('v-guide').addEventListener('paste',e=>{const ge=e.target.closest('.ge');if(!ge)return;e.preventDefault();
 // 캡처나 파일을 붙여넣으면 쓰던 줄 아래에 올린다. 글이 같이 있으면(오피스 등) 글을 넣는다
 const fs=[...e.clipboardData.files];if(fs.length&&!e.clipboardData.getData('text/plain')){const i=[...$('gsecs').children].indexOf(ge.closest('.gsec'));let n=caret();while(n&&n.parentElement!==ge)n=n.parentElement;
  return addGFiles(fs,{i,k:n?[...ge.children].indexOf(n)+1:1e4})}
 const h=e.clipboardData.getData('text/html'),t=e.clipboardData.getData('text/plain'),c=h&&cleanHtml(h);
 // 주소만 붙여넣으면 바로 링크가 된다. 글자를 골라 둔 상태면 그 글자에 건다
 if(/^https?:\/\/\S+$/i.test(t.trim())){const u=t.trim();return void(getSelection().isCollapsed?document.execCommand('insertHTML',false,`<a href="${esc(u)}">${esc(u)}</a>`):document.execCommand('createLink',false,u))}
 c?document.execCommand('insertHTML',false,c):document.execCommand('insertText',false,t);decoFigs()});
$('v-guide').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b){if(gEd&&e.target.closest('.ge a'))e.preventDefault();return}
 const g=b.dataset.g,sec=b.closest('.gsec'),x=caret(),cmd=(c,v)=>document.execCommand(c,false,v);
 if(g==='edit')return editGuide();
 if(!gEd)return;
 if(g==='save')return saveGuide(b);
 if(g==='cancel'){if(gEd.dirty&&!b.dataset.arm){b.dataset.arm=1;b.textContent='정말 취소';setTimeout(()=>{delete b.dataset.arm;b.textContent='취소'},4000);return}gEd=null;return drawGuide()}
 if(g==='add'){$('gsecs').insertAdjacentHTML('beforeend',secEd({t:'',h:''}));$('gsecs').lastElementChild.querySelector('input').focus();gEd.dirty=true;return}
 if(g==='frm'){b.closest('figure').remove();gEd.dirty=true;return}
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
// 모든 회차가 같이 쓰는 OAP·자막 파일. 회차마다 다른 자료는 회차 페이지에 넣는다
const CATS=['OAP','자막','기타'];
let aUp=[],aQ=Promise.resolve(),aLink='',aArm=0; // aUp: 올라가는 중인 파일, aLink: 링크 입력 칸이 열린 묶음
let TH={}; // 미리보기 주소. 서명 주소가 바뀔 때마다 그림을 다시 받지 않게 6시간은 그대로 쓴다
const thOf=x=>{if(!x.thumb||!x.turl)return '';const o=TH[x.thumb];return (o&&Date.now()-o.at<216e5?o:TH[x.thumb]={u:x.turl,at:Date.now()}).u};
const extOf=n=>(/\.([a-z0-9]{1,6})$/i.exec(n)||[,'파일'])[1].toUpperCase();
const extC=e=>/^(MOGRT|PRPROJ|AEP|PRFPSET|SRT)$/.test(e)?'x1':/^(PNG|JPE?G|GIF|WEBP|SVG|PSD|AI|EPS|TIFF?)$/.test(e)?'x2':/^(MP4|MOV|WEBM|MXF)$/.test(e)?'x3':/^(TTF|OTF|WOFF2?|TTC)$/.test(e)?'x4':/^(WAV|MP3|AIFF?|M4A)$/.test(e)?'x5':'x0';
const ALINK='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 3.25H3.25v9.5h9.5V9.5M9.25 2.75h4v4M13 3L7.5 8.5"/></svg>';
// 묶음 안의 글과 체크리스트 줄. 편집자는 보기만 한다
const aLine=(x,w)=>`<div class="aln k-${x.kind}${x.done?' done':''}" data-id="${x.id}" data-k="${x.kind}">${x.kind==='todo'?`<input type="checkbox" ${x.done?'checked':''} ${w&&!x.tmp?'':'disabled'} aria-label="완료">`:''}<div class="tx"${w&&!x.tmp?` contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-multiline="true" aria-label="${FT[x.kind]}"`:''}>${rich(x.name)}</div></div>`;
let aLate=false; // 글을 쓰는 동안 미룬 다시 그리기
function drawFiles(){
 const ae=document.activeElement;if(ae&&ae.isContentEditable&&$('v-files').contains(ae)){aLate=true;return}aLate=false;
 if(mn&&$('v-files').contains(mn.el))closeMenu();
 const old=$('asl'),kept=old&&old.dataset.c===aLink?[old.elements.name.value,old.elements.url.value]:null,w=canW();
 const card=x=>{const t=thOf(x),e=x.path?extOf(x.name):'';return `<div class="acd"><a href="${esc(x.path?x.url+'&download='+encodeURIComponent(x.name):x.url)}" title="${esc(x.name)}"${x.path?` download="${esc(x.name)}"`:' target="_blank" rel="noopener"'}><span class="acv ${t?'':x.path?extC(e):'x0'}">${t?`<img src="${esc(t)}" alt="" loading="lazy" draggable="false">`:x.path?`<b>${esc(e)}</b>`:ALINK}</span><span class="acn">${esc(x.name)}</span></a>${w?`<button type="button" class="btn sm warn${aArm===x.id?' arm':''}" data-adl="${x.id}" aria-label="${esc(x.name)} 지우기">${aArm===x.id?'정말 지우기':'지우기'}</button>`:''}</div>`};
 $('v-files').innerHTML=`<h1>자료</h1>${CATS.map(c=>{const l=AS.filter(x=>x.cat===c&&!x.kind),ls=AS.filter(x=>x.cat===c&&x.kind),up=aUp.filter(x=>x.c===c);return `<section class="asc" data-c="${c}" aria-label="${c}"><h2>${c}</h2>${l.length||up.length?`<div class="agr">${l.map(card).join('')}${up.map(x=>`<div class="acd"><span class="acv x0"><b data-up="${x.id}">${x.p}%</b></span><span class="acn">${esc(x.n)}</span></div>`).join('')}</div>`:''}<div class="als">${ls.map(x=>aLine(x,w)).join('')}</div>
  ${!w?(l.length||up.length||ls.length?'':'<p class="empty">아직 없어요.</p>'):aLink===c?`<form class="asl" id="asl" data-c="${c}"><input name="name" required maxlength="200" placeholder="이름" aria-label="이름"><input name="url" type="url" required maxlength="500" placeholder="https://" aria-label="주소"><span><button type="button" class="btn sm txt" data-aln>취소</button><button class="btn sm pri">넣기</button></span></form>`:`<button type="button" class="aad" data-aad aria-haspopup="dialog" aria-expanded="false">클릭해서 넣기</button>`}</section>`}).join('')}`;
 if(kept&&$('asl'))[$('asl').elements.name.value,$('asl').elements.url.value]=kept;
}
// 올릴 때 미리보기 그림을 만든다. 이미지, 영상 한 장면, mogrt 안의 thumb.png. 못 만들면 null이고 카드에 파일 종류만 보인다
async function zipThumb(f){const b=new Uint8Array(await f.arrayBuffer()),v=new DataView(b.buffer);let p=b.length-22;
 while(p>=0&&v.getUint32(p,true)!==0x06054b50)p--;if(p<0)return null;
 let n=v.getUint16(p+10,true),o=v.getUint32(p+16,true);
 while(n--&&v.getUint32(o,true)===0x02014b50){const m=v.getUint16(o+10,true),z=v.getUint32(o+20,true),a=v.getUint16(o+28,true),h=v.getUint32(o+42,true),name=new TextDecoder().decode(b.subarray(o+46,o+46+a));
  if(/(^|\/)thumb\.(png|jpe?g)$/i.test(name)){const s=h+30+v.getUint16(h+26,true)+v.getUint16(h+28,true),d=new Blob([b.subarray(s,s+z)]);
   return m===0?d:m===8?await new Response(d.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob():null}
  o+=46+a+v.getUint16(o+30,true)+v.getUint16(o+32,true)}
 return null}
async function makeThumb(f){let u='';
 try{const e=extOf(f.name),mo=e==='MOGRT',vid=/^(MP4|MOV|WEBM)$/.test(e);if(!mo&&!vid&&!/^(PNG|JPE?G|GIF|WEBP|SVG)$/.test(e))return null;
  const src=mo?await zipThumb(f):f;if(!src)return null;u=URL.createObjectURL(src);let el,W,H;
  if(vid){el=document.createElement('video');el.muted=true;el.playsInline=true;el.preload='auto';
   await new Promise((ok,no)=>{setTimeout(no,8000);el.onerror=no;el.onloadeddata=()=>{el.onseeked=ok;el.currentTime=Math.min(1,(el.duration||0)/3)||.01};el.src=u});W=el.videoWidth;H=el.videoHeight}
  else{el=new Image();el.src=u;await el.decode();W=el.naturalWidth||640;H=el.naturalHeight||360}
  if(!W||!H)return null;const k=Math.min(1,640/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));
  // 배경이 투명한 로고·자막은 흰 글자도 검은 글자도 보이게 중간 회색을 깐다
  const g=c.getContext('2d');g.drawImage(el,0,0,c.width,c.height);g.globalCompositeOperation='destination-over';g.fillStyle='#8f8e89';g.fillRect(0,0,c.width,c.height);
  return await new Promise(r=>c.toBlob(r,'image/jpeg',.82))}
 catch(e){return null}finally{if(u)URL.revokeObjectURL(u)}}
const aDraw=()=>{if(tab==='files'&&me)drawFiles()};
function addAssets(files,c){
 const big=files.filter(f=>f.size>GMAX),fs=files.filter(f=>f.size&&f.size<=GMAX);
 if(big.length)say(`${big[0].name}${big.length>1?` 외 ${big.length-1}개`:''}: 50MB가 넘어서 못 올려요. 드라이브에 올리고 링크로 넣어 주세요`,1);
 fs.forEach(f=>{const x={id:Math.random().toString(36).slice(2),c,n:f.name.normalize('NFC').slice(-200),p:0};aUp.push(x);upN++;
  aQ=aQ.then(async()=>{try{
    const j=await call('file_add',{dir:'lib',name:f.name,size:f.size});
    await putFile(j.url,f,p=>{x.p=p;const n=$('v-files').querySelector(`[data-up="${x.id}"]`);if(n)n.textContent=p+'%'});
    let thumb;const t=await makeThumb(f);
    if(t)try{const q=await call('file_add',{dir:'lib',name:'thumb.jpg',size:t.size});await putFile(q.url,t,()=>{});thumb=q.path}catch(e){}// 미리보기가 안 올라가도 파일은 남긴다
    const r=await call('asset_add',{cat:c,name:x.n,path:j.path,size:f.size,thumb});aUp=aUp.filter(v=>v!==x);setData(r.data);if(!big.length)say('올렸어요')}
   catch(e){aUp=aUp.filter(v=>v!==x);if(e.message==='auth')fail(e);else say(e.text||`${x.n}: 올리지 못했어요. 다시 넣어 주세요`,1)}
   upN--;aDraw()})});
 aDraw()}
const aPick=document.createElement('input');aPick.type='file';aPick.multiple=true;
$('v-files').addEventListener('submit',async e=>{e.preventDefault();const fm=e.target,u=fm.elements.url.value.trim(),n=fm.elements.name.value.trim();if(!/^https?:\/\/\S+$/i.test(u))return say('http로 시작하는 주소를 넣어 주세요',1);
 if(await act('asset_add',{cat:fm.dataset.c,name:n,url:u},'링크를 넣었어요')){aLink='';aDraw()}});
$('v-files').addEventListener('click',e=>{const a=e.target.closest('.aln a');if(a){e.preventDefault();open(a.href,'_blank','noopener');return}
 const b=e.target.closest('button');if(!b)return;const c=b.closest('.asc').dataset.c;
 if('aad' in b.dataset){if(mn&&mn.el===b)return closeMenu(1);const up=()=>{aPick.value='';aPick.onchange=()=>addAssets([...aPick.files],c);aPick.click()};
  openMenu(b,'넣기',[{t:KI.file+'파일 첨부',f:up},{t:KI.todo+'체크리스트',f:()=>aNew(c,'todo')},{t:KI.text+'일반 텍스트',f:()=>aNew(c,'text')},{t:KI.link+'링크',f:()=>{aLink=c;drawFiles();$('asl').elements.name.focus()}}])}
 else if('aln' in b.dataset){aLink=aLink===c?'':c;drawFiles();if(aLink)$('asl').elements.name.focus()}
 else if(b.dataset.adl){const id=+b.dataset.adl;if(aArm!==id){aArm=id;drawFiles();setTimeout(()=>{if(aArm===id){aArm=0;aDraw()}},4000);return}aArm=0;act('asset_del',{id},'지웠어요')}});
// 글과 체크리스트 줄 쓰기. 줄을 떠나면 저장하고, 비우면 지운다
const aSet=(b,ok)=>call(b.a,b).then(j=>{setData(j.data);say(ok||'저장했어요');aDraw()},fail);
function aNew(c,kind){const s=document.querySelector(`.asc[data-c="${c}"] .als`);s.insertAdjacentHTML('beforeend',aLine({id:'',kind,name:''},1));s.lastElementChild.querySelector('.tx').focus()}
// 줄 하나를 저장한다. 새 줄은 서버가 답할 때까지 임시 줄로 보인다
function aSave(n){const t=n.querySelector('.tx'),v=textOf(t).trim().slice(0,BMAX),c=n.closest('.asc').dataset.c,kind=n.dataset.k;if(n.dataset.sv)return;
 if(!n.dataset.id){n.dataset.sv=1;if(!v)return n.remove();const x={id:'t'+Math.random(),cat:c,kind,name:v,tmp:true};AS.push(x);const box=n.querySelector('input'),lock=on=>{t.contentEditable=on?'false':'plaintext-only';if(box)box.disabled=on};lock(true);
  aSet({a:'asset_add',cat:c,kind,name:v}).then(()=>{if(AS.includes(x)){AS=AS.filter(y=>y!==x);delete n.dataset.sv;return lock(false)}// 저장이 안 됐으면 쓴 글을 남겨 둔다
   // 다음 줄을 쓰는 중이라 다시 그리지 못했으면 이 줄에 번호만 붙인다
   const y=n.isConnected&&AS.filter(y=>y.cat===c&&y.kind===kind&&y.name===v).pop();if(y){n.dataset.id=y.id;delete n.dataset.sv;lock(false)}});return}
 const x=AS.find(y=>y.id===+n.dataset.id);if(!x||x.name===v)return;if(!v){n.dataset.sv=1;n.remove();return aSet({a:'asset_del',id:x.id},'지웠어요')}x.name=v;aSet({a:'asset_set',id:x.id,name:v})}
$('v-files').addEventListener('focusout',e=>{const n=e.target.closest('.aln');if(!n||!e.target.isContentEditable)return;const t=e.target,v=textOf(t);aSave(n);if(n.isConnected)t.innerHTML=rich(v);if(aLate)setTimeout(aDraw,250)});
$('v-files').addEventListener('keydown',e=>{const n=e.target.closest('.aln');if(!n||!e.target.isContentEditable||e.isComposing||e.keyCode===229)return;
 if(e.key==='Escape')return e.target.blur();
 if(e.key==='Backspace'&&!textOf(e.target)){e.preventDefault();const p=n.previousElementSibling?.querySelector('[contenteditable=plaintext-only]');e.target.blur();if(p){p.focus();getSelection().selectAllChildren(p);getSelection().collapseToEnd()}return}
 if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();if(!textOf(e.target).trim())return e.target.blur();const c=n.closest('.asc').dataset.c,k=n.dataset.k;e.target.blur();aNew(c,k)}});
$('v-files').addEventListener('change',e=>{const n=e.target.matches('.aln input')&&e.target.closest('.aln');if(!n)return;const x=AS.find(y=>y.id===+n.dataset.id);if(!x){e.target.checked=false;return}
 x.done=e.target.checked;n.classList.toggle('done',x.done);aSet({a:'asset_set',id:x.id,done:x.done})});
// 끌어다 놓으면 그 묶음에 들어간다. 묶음 밖에 놓으면 가장 가까운 묶음으로
const aSec=e=>{const l=[...document.querySelectorAll('.asc')],d=n=>{const r=n.getBoundingClientRect();return Math.max(r.top-e.clientY,e.clientY-r.bottom,0)};return e.target.closest?.('.asc')||l.sort((a,b)=>d(a)-d(b))[0]},aMark=x=>document.querySelectorAll('.asc').forEach(v=>v.classList.toggle('on',v===x));
document.addEventListener('dragover',e=>{if(tab!=='files'||!me)return;const t=gType(e);if(!t)return;e.preventDefault();const x=canW()&&aSec(e);e.dataTransfer.dropEffect=!x?'none':t==='link'?'link':'copy';aMark(x)});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget&&tab==='files')aMark()});
document.addEventListener('drop',e=>{if(tab!=='files'||!me)return;const t=gType(e);if(!t)return;e.preventDefault();aMark();const x=canW()&&aSec(e);if(!x)return;const c=x.dataset.c;
 if(t==='file'){const it=[...e.dataTransfer.items].filter(i=>i.kind==='file'),isDir=i=>i.webkitGetAsEntry?.()?.isDirectory,dir=it.some(isDir),fs=it.filter(i=>!isDir(i)).map(i=>i.getAsFile()).filter(Boolean);
  if(dir)say('폴더는 zip으로 묶어서 넣어 주세요',1);return addAssets(fs,c)}
 const u=e.dataTransfer.getData('text/uri-list').split(/\r?\n/).find(v=>/^https?:\/\/\S+$/i.test(v));if(!u)return;
 const a=new DOMParser().parseFromString(e.dataTransfer.getData('text/html'),'text/html').querySelector('a');
 act('asset_add',{cat:c,name:((a&&a.textContent.trim())||u).slice(0,200),url:u},'링크를 넣었어요')});

// ───── 계정 (PD·PM) ─────
let acDel=null,delArm=null;
function drawAcct(){
 // 다른 탭에 다녀와서 다시 그려도 쓰던 이름과 비밀번호는 남긴다
 const old=$('acf'),kept=old&&[old.elements.name.value,old.elements.password.value];
 $('v-acct').innerHTML=`<h1>편집자 계정</h1>
 <form class="form" id="acf"><div class="cols two"><label class="field">이름 (일정표 담당자 이름과 똑같이)<input name="name" required maxlength="20" autocomplete="off" list="acn"><datalist id="acn">${(people||[]).filter(n=>!AC.some(a=>a.name===n)).map(n=>`<option value="${esc(n)}">`).join('')}</datalist></label>
  <label class="field">비밀번호 (4자 이상)<input name="password" type="password" required minlength="4" maxlength="100" autocomplete="new-password"></label></div>
  <div class="row"><button class="btn pri">계정 만들기</button></div></form>
 <h2>만든 계정</h2>${AC.length?`<table class="nt"><thead><tr><th>이름</th><th>만든 날</th><th>맡은 회차</th><th></th></tr></thead><tbody>${AC.map(a=>`<tr><th>${ptag(a.name)}</th><td>${md(a.created_at.slice(0,10))}</td><td>${EP.filter(e=>ROLES.some(([k])=>(A[e.n]||{})[k]===a.name)).map(e=>e.n).join(', ')||'<span class="dim">없음</span>'}</td>
  <td style="white-space:nowrap">${acDel===a.id?`<input type="password" placeholder="새 비밀번호" aria-label="${esc(a.name)} 새 비밀번호" minlength="4" autocomplete="new-password" data-npw="${a.id}" style="height:28px;border:1px solid #37352f33;border-radius:6px;padding:0 8px;width:140px"> <button type="button" class="btn sm" data-setpw="${a.id}">바꾸기</button>`:`<button type="button" class="btn sm txt" data-pw="${a.id}">비밀번호 바꾸기</button>`}<button type="button" class="btn sm txt warn" data-adel="${a.id}">${delArm==='a'+a.id?'정말 지우기':'지우기'}</button></td></tr>`).join('')}</tbody></table>`:'<p class="empty">아직 만든 계정이 없어요.</p>'}`;
 if(kept)[$('acf').elements.name.value,$('acf').elements.password.value]=kept;
}
if(PAGE==='dash')$('v-acct').addEventListener('submit',async e=>{e.preventDefault();const fm=e.target,name=fm.name.value.trim();if(await act('acct_add',{name,password:fm.password.value},`${name} 계정을 만들었어요`))$('acf').reset()});
if(PAGE==='dash')$('v-acct').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.pw){acDel=+d.pw;drawAcct();$('v-acct').querySelector('[data-npw]').focus()}
 else if(d.setpw){const v=$('v-acct').querySelector('[data-npw]').value;if(v.length<4)return say('비밀번호는 4자 이상이에요',1);acDel=null;act('acct_pw',{id:+d.setpw,password:v},'비밀번호를 바꿨어요')}
 else if(d.adel){const k='a'+d.adel;if(delArm!==k){delArm=k;drawAcct();setTimeout(()=>{if(delArm===k){delArm=null;if(tab==='acct')drawAcct()}},4000);return}delArm=null;act('acct_del',{id:+d.adel},'계정을 지웠어요')}});

// ───── 시작 ─────
showView();draw();
// 입력 중이면 화면을 다시 그리지 않는다
const typing=()=>{const a=document.activeElement;return a&&(a.isContentEditable||(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='checkbox'))};
if(tok&&tab!=='acct')recall();
session();
addEventListener('pagehide',remember);
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
// 다른 사람이 바꾼 내용은 이 탭으로 돌아올 때 다시 받아온다
document.addEventListener('visibilitychange',()=>{if(document.hidden||typing()||dirty.size||gone.size)return;if(tok)session()});
})();
