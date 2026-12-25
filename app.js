/* ميزان — الحسابات والخطة */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const r5=n=>Math.round(n/5)*5, r10=n=>Math.round(n/10)*10;
const num=n=>Number(n).toLocaleString('en-US');

function header(active){
  return `<header class="site"><div class="wrap nav">
   <a class="logo" href="index.html"><svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#0A0B0E"/><path d="M10 26h6l4-11 4 15 4-8h4" stroke="#C9F227" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>ميزان</a>
   <nav class="nav-links" id="navl">
     <a href="index.html" class="${active==='home'?'on':''}">الرئيسية</a>
     <a href="form.html" class="${active==='form'?'on':''}">اعمل خطتك</a>
     <a href="guide.html" class="${active==='guide'?'on':''}">دليل بالعربي</a>
   </nav>
   <div class="nav-end"><a class="btn btn-volt btn-sm" href="form.html">ابدأ دلوقتي</a>
     <button class="burger" onclick="document.getElementById('navl').classList.toggle('open')">☰</button></div>
  </div></header>`;
}
function footer(){
  return `<footer class="site"><div class="wrap">
   <div class="foot-grid">
    <div><div class="logo-foot">ميزان · MIZAN</div>
      <p style="font-size:.9rem;max-width:36ch">منصة عربية بتحوّل بياناتك لخطة تمرين وأكل بالأرقام — بحسابات معروفة، مش تخمين.</p></div>
    <div><h4>الموقع</h4><a href="index.html">الرئيسية</a><a href="form.html">اعمل خطتك</a><a href="guide.html">دليل بالعربي</a></div>
    <div><h4>المعادلات</h4><a href="guide.html#math">Mifflin-St Jeor</a><a href="guide.html#math">TDEE والنشاط</a><a href="guide.html#math">الماكروز</a></div>
    <div><h4>تنبيه</h4><p style="font-size:.85rem">ميزان أداة تعليمية ومش بديل عن استشارة دكتور أو أخصائي تغذية. لو عندك مرض مزمن أو إصابة، استشير مختص قبل ما تبدأ.</p></div>
   </div>
   <div class="foot-bottom"><span>© 2026 ميزان</span><span>الحسابات: Mifflin-St Jeor · TDEE · ١.٦–٢.٢ جم بروتين/كجم</span></div>
  </div></footer>`;
}
function layout(a){const h=$('#hdr');if(h)h.innerHTML=header(a);const f=$('#ftr');if(f)f.innerHTML=footer();}

/* ---------- الحسابات ---------- */
const ACT={2:1.375,3:1.45,4:1.55,5:1.65,6:1.725};
function calculate(d){
  const w=+d.weight, h=+d.height, age=+d.age;
  const bmr = 10*w + 6.25*h - 5*age + (d.sex==='female' ? -161 : 5);
  let act = ACT[+d.days] || 1.4;
  if(d.daily==='low') act -= 0.06; if(d.daily==='high') act += 0.06;
  const tdee = bmr*act;
  const target = d.goal==='bulk' ? Math.max(tdee+250, tdee*1.12)
              : d.goal==='cut'  ? Math.max(tdee*0.8, tdee-750)
              : tdee;
  const protG = (d.goal==='cut'?2.2:d.goal==='bulk'?1.8:1.8)*w;
  const fatG = Math.max(0.7*w, target*0.25/9);
  const carbG = Math.max(0, (target - protG*4 - fatG*9)/4);
  const bmi = w/Math.pow(h/100,2);
  const water = 35*w + 500;
  const weekly = d.goal==='bulk' ? w*0.0035 : d.goal==='cut' ? -w*0.0075 : 0;
  return {bmr:Math.round(bmr), tdee:Math.round(tdee), target:Math.round(target),
    prot:Math.round(protG), fat:Math.round(fatG), carb:Math.round(carbG),
    protK:Math.round(protG*4), fatK:Math.round(fatG*9), carbK:Math.round(carbG*4),
    bmi:+bmi.toFixed(1), water:Math.round(water/100)*100, weekly:+weekly.toFixed(2), act:+act.toFixed(3)};
}
function bmiLabel(b){return b<18.5?'نقص وزن':b<25?'وزن طبيعي':b<30?'زيادة وزن':'سمنة';}

/* ---------- خطة التمرين ---------- */
const SPLITS={
 2:['كامل الجسم A','كامل الجسم B'],
 3:['كامل الجسم A','كامل الجسم B','كامل الجسم C'],
 4:['علوي A','سفلي A','علوي B','سفلي B'],
 5:['دفع (صدر/كتف/تراي)','سحب (ضهر/باي)','أرجل','علوي شامل','سفلي + كور'],
 6:['دفع A','سحب A','أرجل A','دفع B','سحب B','أرجل B']};
function patterns(day){
  if(day.startsWith('كامل')) return ['squat','push','pull','hinge','core','cardio'];
  if(day.startsWith('علوي')) return ['push','pull','push','pull','core'];
  if(day.startsWith('سفلي')) return ['squat','hinge','squat','core','cardio'];
  if(day.startsWith('دفع')) return ['push','push','push','core'];
  if(day.startsWith('سحب')) return ['pull','pull','pull','core'];
  if(day.startsWith('أرجل')) return ['squat','hinge','squat','hinge','core'];
  return ['squat','push','pull','core'];
}
const EQSET={gym:['none','chair','mat','band','dumbbell','rope'],homew:['none','chair','mat','band','dumbbell'],homen:['none','chair','mat']};
const LEVELCAP={beginner:2,intermediate:2,advanced:3};
function injuryFlags(txt){
  const t=(txt||'');const f=[];
  if(/ركب|ركبة|ركبتين/.test(t)) f.push('knee');
  if(/ضهر|ظهر|أسفل الظهر|ديسك/.test(t)) f.push('back');
  if(/كتف|اكتاف|أكتاف/.test(t)) f.push('shoulder');
  if(/رسغ|كوع|معصم/.test(t)) f.push('wrist');
  if(/قلب|ضغط|سكر|ربو|تنفس/.test(t)) f.push('medical');
  return f;
}
const BAD={knee:['jumpingjack','burpee','skip','chairstep','lunge'],back:['dbrow','superman','dbgoblet','burpee'],shoulder:['dbpress','pushup','pushup-wall','bandpull','shoulderopen'],wrist:['pushup','pushup-wall','mountain','burpee'],medical:['burpee','skip','highknees']};
function trainingPlan(d){
  const days=+d.days, split=SPLITS[days]||SPLITS[3];
  const eq=EQSET[d.place]||EQSET.homen, cap=LEVELCAP[d.level]||2;
  const flags=injuryFlags(d.injury);
  const banned=new Set(flags.flatMap(f=>BAD[f]||[]));
  const pool=EX.filter(e=>eq.includes(e.eq)&&e.lv<=cap&&!banned.has(e.id));
  const count={30:4,45:5,60:6,75:7}[d.duration]||5;
  const scheme = d.goal==='bulk'?{sets:4,reps:'٦–١٠',rest:'٩٠–١٢٠ ثانية',cardio:0}
    : d.goal==='cut'?{sets:3,reps:'١٢–١٥',rest:'٤٥–٦٠ ثانية',cardio:12}
    : {sets:3,reps:'٨–١٢',rest:'٦٠–٩٠ ثانية',cardio:5};
  if(d.level==='beginner') scheme.sets=Math.max(2,scheme.sets-1);
  const warm = pickWarm(pool);
  const out=[];
  split.forEach((dayName,i)=>{
    const pats=patterns(dayName);
    const list=[];
    for(let k=0;k<count;k++){
      const pat=pats[k%pats.length];
      const cands=pool.filter(e=>e.pat===pat&&!list.includes(e));
      if(cands.length) list.push(cands[(i*3+k*5)%cands.length]);
    }
    let guard=0;
    while(list.length<count&&guard<40){ const extra=pool[(i*3+list.length*7)%pool.length]; if(!list.includes(extra))list.push(extra); guard++; }
    if(!list.length) pool.slice(0,count).forEach(e=>list.push(e));
    out.push({day:dayName, items:list.map(e=>({n:e.n, m:e.m, cue:e.cue,
      sets:e.u==='ثانية'?scheme.sets:scheme.sets,
      reps:e.u==='ثانية'?'٣٠–٤٥ ثانية':e.u==='دقيقة'?'٥–٨ دقايق':scheme.reps,
      rest:e.t==='مرونة'||e.t==='استشفاء'?'—':scheme.rest}))});
  });
  return {days:out, warm, cardio:scheme.cardio, flags, scheme};
}
function pickWarm(pool){
  const w=pool.filter(e=>e.t==='كارديو'&&e.lv<=1).slice(0,1).concat(pool.filter(e=>e.t==='مرونة').slice(0,1));
  return w.length?w.map(e=>({n:e.n,cue:e.cue})):[{n:'مشي سريع في المكان',cue:'٥ دقايق'},{n:'دوران كتف ووسط',cue:'١٠ دورات لكل اتجاه'}];
}
/* ---------- خطة الأكل ---------- */
function meals(m){
  return MEALS.map(meal=>{
    const kcal=Math.round(m.target*meal.share);
    const P=m.prot*meal.share, C=m.carb*meal.share, F=m.fat*meal.share;
    let pLeft=P, cLeft=C, fLeft=F; const items=[]; let kcalSum=0,pSum=0,cSum=0,fSum=0;
    meal.items.forEach(it=>{
      const f=FOOD[it.f]; let grams=0;
      if(it.role==='p'){ grams = r5((P*(it.share||1))/(f.p/100)); if(f.per) grams=Math.max(f.per,Math.round(grams/f.per)*f.per); pLeft-=grams*f.p/100; }
      else if(it.role==='fixed'){ grams=it.g; }
      const add=(g)=>{const kk=g*f.k/100; kcalSum+=kk;pSum+=g*f.p/100;cSum+=g*f.c/100;fSum+=g*f.f/100;};
      if(grams>0){ add(grams); items.push({name:f.n, grams, note:f.unit?Math.round(grams/(f.per||50))+' '+f.unit:null}); cLeft-=grams*f.c/100; fLeft-=grams*f.f/100; }
    });
    // كارب
    const carbItem=meal.items.find(i=>i.role==='c');
    if(carbItem){const f=FOOD[carbItem.f]; let g=r5(Math.max(0,cLeft)/(f.c/100)); g=Math.min(g, carbItem.max||300); if(g>=15){kcalSum+=g*f.k/100;pSum+=g*f.p/100;cSum+=g*f.c/100;fSum+=g*f.f/100;items.push({name:f.n,grams:g});}}
    // دهون
    const fatItem=meal.items.find(i=>i.role==='f');
    if(fatItem){const f=FOOD[fatItem.f]; let g=r5(Math.max(0,fLeft)/(f.f/100)); g=Math.min(g,fatItem.f==='oil'?30:40); if(g>=5){kcalSum+=g*f.k/100;pSum+=g*f.p/100;cSum+=g*f.c/100;fSum+=g*f.f/100;items.push({name:f.n,grams:g});}}
    return {slot:meal.slot, target:kcal, kcal:Math.round(kcalSum), p:Math.round(pSum), c:Math.round(cSum), f:Math.round(fSum), items};
  });
}

/* ---------- صفحة الفورم ---------- */
function pageForm(){
  const d=get('mz_data',null)||{sex:'male',goal:'bulk',level:'beginner',days:'3',place:'gym',duration:'45',daily:'mid'};
  const f=$('#f');
  $$('[name]',f).forEach(el=>{if(d[el.name]!==undefined)el.value=d[el.name];});
  const sync=()=>{$$('.pick').forEach(g=>{const n=g.dataset.name;$$('.pick-opt',g).forEach(o=>o.classList.toggle('on',o.dataset.v===String($(`[name="${n}"]`,f).value)))});};
  $$('.pick').forEach(g=>{$$('.pick-opt',g).forEach(o=>o.onclick=()=>{$(`[name="${g.dataset.name}"]`,f).value=o.dataset.v;sync();});});
  sync();
  f.onsubmit=e=>{
    e.preventDefault();
    const data={};let ok=true;
    const need=(n,test,msg)=>{const el=$(`[name="${n}"]`,f);const bad=!test(el.value);el.closest('.field')?.classList.toggle('bad',bad);if(bad)ok=false;};
    need('age',v=>+v>=10&&+v<=80);
    need('height',v=>+v>=120&&+v<=220);
    need('weight',v=>+v>=30&&+v<=250);
    $$('[name]',f).forEach(el=>data[el.name]=el.value);
    data.injury=data.injury||'';
    if(!ok){document.querySelector('.field.bad')?.scrollIntoView({behavior:'smooth',block:'center'});return;}
    set('mz_data',data); location.href='plan.html';
  };
}
/* ---------- صفحة الخطة ---------- */
function pagePlan(){
  const d=get('mz_data',null);
  if(!d){location.href='form.html';return;}
  const m=calculate(d), tr=trainingPlan(d), ml=meals(m);
  const goalTxt={bulk:'تضخيم (بناء عضل)',cut:'تنشيف (خسارة دهون)',maintain:'حفاظ على الوزن'}[d.goal];
  const lvlTxt={beginner:'مبتدئ',intermediate:'متوسط',advanced:'متقدم'}[d.level];
  const placeTxt={gym:'جيم',homew:'البيت بأوزان',homen:'البيت بدون أدوات'}[d.place];
  const dayTxt={low:'حركة قليلة',mid:'حركة متوسطة',high:'حركة كتير'}[d.daily||'mid'];
  const warn=[];
  if(tr.flags.length) warn.push('كتبت إن عندك إصابة أو حالة صحية. شيلنا من خطتك التمارين اللي بتزوّد الحمل على المنطقة دي، لكن لازم تستشير دكتور أو أخصائي قبل ما تبدأ.');
  if(+d.age<18) warn.push('إنت تحت ١٨ سنة: التزم بالأوزان الخفيفة والتركيز على الأداء الصح، ومتزودش الأوزان بسرعة. الأفضل تمرن مع مدرب.');
  if(m.bmi>=30) warn.push('مؤشر كتلة جسمك '+m.bmi+' ('+bmiLabel(m.bmi)+'). ابدأ بالمشي والتمارين الخفيفة وزوّد بالتدريج، ولو عندك أي حالة مزمنة استشير دكتور.');
  if(m.bmi<18.5) warn.push('مؤشر كتلة جسمك '+m.bmi+' ('+bmiLabel(m.bmi)+'). هدف التضخيم مناسب ليك، بس راجع دكتور لو النقص ده مستمر.');
  const macroBar=(g,k,label,color)=>`<div style="margin-bottom:.7rem"><div style="display:flex;justify-content:space-between;font-weight:800;font-size:.9rem"><span>${label}</span><span>${num(g)} جم · ${num(k)} سعرة</span></div>
    <div style="height:10px;background:#EDEBE3;border-radius:99px;overflow:hidden;margin-top:.3rem"><i style="display:block;height:100%;width:${Math.round(k/m.target*100)}%;background:${color}"></i></div></div>`;
  $('#plan').innerHTML=`
  <div class="plan-top">
    <div>
      <span class="eyebrow">خطتك جاهزة</span>
      <h1>خطة ${goalTxt}</h1>
      <p style="color:#C9CACF;margin-top:.5rem">${lvlTxt} · ${d.days} أيام تمرين في الأسبوع · ${placeTxt} · ${d.duration} دقيقة للتمرين · نشاط يومي: ${dayTxt}</p>
    </div>
    <div class="kcal-box">
      <div style="font-size:.85rem;color:#C9CACF">سعراتك اليومية</div>
      <div class="kcal-num">${num(m.target)}</div>
      <div style="font-size:.85rem;color:#9EA0A8">سعرة حرارية / يوم</div>
      <button class="btn btn-volt btn-block no-print" style="margin-top:1rem" onclick="window.print()">اطبع / احفظ PDF</button>
    </div>
  </div>
  ${warn.length?`<div class="warn">${warn.map(w=>`<p>⚠️ ${w}</p>`).join('')}</div>`:''}
  <section class="grid-4">
    <div class="stat"><b>${num(m.bmr)}</b><span>BMR — احتياج جسمك في الراحة</span></div>
    <div class="stat"><b>${num(m.tdee)}</b><span>TDEE — احتياجك مع نشاطك (معامل ${m.act})</span></div>
    <div class="stat"><b>${m.bmi}</b><span>مؤشر كتلة الجسم — ${bmiLabel(m.bmi)}</span></div>
    <div class="stat"><b>${num(m.water)} مل</b><span>مية في اليوم (${d.days} أيام تمرين)</span></div>
  </section>
  <section>
    <div class="sec-head"><div><span class="eyebrow">التغذية</span><h2>الماكروز بتاعتك</h2></div>
    <p>${d.goal==='bulk'?'فايض سعرات '+num(m.target-m.tdee)+' سعرة فوق احتياجك — كفاية لبناء عضل بأقل دهون.':d.goal==='cut'?'عجز '+num(m.tdee-m.target)+' سعرة تحت احتياجك — نزول آمن مع الحفاظ على العضل.':'سعراتك مساوية لاحتياجك — حفاظ على الوزن مع تحسين الشكل والقوة.'}</p></div>
    <div class="card">
      ${macroBar(m.prot,m.protK,'بروتين',"#0A0B0E")}
      ${macroBar(m.carb,m.carbK,'كارب',"#C9F227")}
      ${macroBar(m.fat,m.fatK,'دهون',"#FF8A5B")}
      <p style="font-size:.85rem;color:var(--muted);margin-top:.6rem">بروتين ${(m.prot/(+d.weight)).toFixed(1)} جم لكل كيلو من وزنك · التغيير المتوقع: ${m.weekly>0?'+':''}${m.weekly} كجم في الأسبوع</p>
    </div>
  </section>
  <section style="padding-top:0">
    <div class="sec-head"><div><span class="eyebrow">الأكل</span><h2>وجباتك المصرية بالجرامات</h2></div><p>أربع وجبات موزّعة على سعراتك. الجرامات محسوبة على ماكروزك بالظبط — تقدر تبدّل الأكل بأي حاجة بنفس الماكروز.</p></div>
    <div class="meals">${ml.map(x=>`<div class="meal"><div class="meal-head"><h4>${x.slot}</h4><span>${num(x.kcal)} سعرة</span></div>
      <ul>${x.items.map(i=>`<li><b>${i.name}</b> — ${i.grams} جم${i.note?` (${i.note})`:''}</li>`).join('')}</ul>
      <div class="meal-macros"><span>بروتين ${x.p} جم</span><span>كارب ${x.c} جم</span><span>دهون ${x.f} جم</span></div></div>`).join('')}</div>
    <div class="card" style="margin-top:1rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:1rem">
      <div><b>إجمالي اليوم:</b> ${num(ml.reduce((s,x)=>s+x.kcal,0))} سعرة</div>
      <div>بروتين ${ml.reduce((s,x)=>s+x.p,0)} جم · كارب ${ml.reduce((s,x)=>s+x.c,0)} جم · دهون ${ml.reduce((s,x)=>s+x.f,0)} جم</div>
    </div>
  </section>
  <section style="padding-top:0">
    <div class="sec-head"><div><span class="eyebrow">التمرين</span><h2>خطة ${d.days} أيام في الأسبوع</h2></div><p>${tr.scheme.sets} مجموعات × ${tr.scheme.reps} تكرار${d.goal==='cut'?' + '+tr.cardio+' دقيقة كارديو في آخر التمرين':''}. راحة بين المجموعات: ${tr.scheme.rest}.</p></div>
    <div class="card" style="margin-bottom:1rem"><b>التسخين (٥–٨ دقايق) قبل كل يوم:</b> ${tr.warm.map(w=>`${w.n}`).join(' + ')} — <span style="color:var(--muted);font-size:.9rem">${tr.warm.map(w=>w.cue).join(' / ')}</span></div>
    <div class="days">${tr.days.map((day,i)=>`<div class="day"><h4>اليوم ${i+1} — ${day.day}</h4>
      <table><thead><tr><th>التمرين</th><th>المجموعات × التكرار</th><th>الراحة</th></tr></thead><tbody>
      ${day.items.map(it=>`<tr><td><b>${it.n}</b><div class="cue">${it.cue}</div></td><td>${it.sets} × ${it.reps}</td><td>${it.rest}</td></tr>`).join('')}
      </tbody></table></div>`).join('')}</div>
  </section>
  <section style="padding-top:0">
    <div class="sec-head"><div><span class="eyebrow">بالعربي</span><h2>اعرف إيه اللي بتعمله</h2></div></div>
    <div class="guide-grid">
      <div class="card"><h3>${GUIDE[d.goal].title}</h3>${GUIDE[d.goal].body.map(p=>`<p>${p}</p>`).join('')}
        <ul>${GUIDE[d.goal].tips.map(t=>`<li>${t}</li>`).join('')}</ul></div>
      <div class="card"><h3>${GUIDE.nutrition.title}</h3>${GUIDE.nutrition.body.map(p=>`<p>${p}</p>`).join('')}
        <ul>${GUIDE.nutrition.tips.map(t=>`<li>${t}</li>`).join('')}</ul></div>
    </div>
  </section>
  <div class="no-print" style="display:flex;gap:.8rem;justify-content:center;flex-wrap:wrap;margin-bottom:2rem">
    <button class="btn btn-volt" onclick="window.print()">اطبع / احفظ الخطة PDF</button>
    <a class="btn btn-ghost" href="form.html">عدّل بياناتك</a>
  </div>`;
  $('#plan-meta').textContent='خطة '+goalTxt+' — '+new Date().toLocaleDateString('ar-EG');
}
