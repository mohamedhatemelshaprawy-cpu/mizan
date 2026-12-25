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
     <a href="progress.html" class="${active==='progress'?'on':''}">متابعة التقدم</a>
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
    <div><h4>الموقع</h4><a href="index.html">الرئيسية</a><a href="form.html">اعمل خطتك</a><a href="guide.html">دليل بالعربي</a><a href="progress.html">متابعة التقدم</a></div>
    <div><h4>المعادلات</h4><a href="guide.html#math">Mifflin-St Jeor</a><a href="guide.html#math">TDEE والنشاط</a><a href="guide.html#math">الماكروز</a></div>
    <div><h4>تنبيه</h4><p style="font-size:.85rem">ميزان أداة تعليمية ومش بديل عن استشارة دكتور أو أخصائي تغذية. لو عندك مرض مزمن أو إصابة، استشير مختص قبل ما تبدأ.</p></div>
   </div>
   <div class="foot-bottom"><span>© 2026 ميزان · Made by Eng Mohamed Hatem Elshaprawy</span><span>الحسابات: Mifflin-St Jeor · TDEE · ١.٦–٢.٢ جم بروتين/كجم</span></div>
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
    const full=/كامل الجسم/.test(dayName);
    const heavy=/أرجل|سفلي/.test(dayName)||(full&&i===0), light=/كور|علوي شامل/.test(dayName)||(full&&i===2);
    const daySets=heavy?scheme.sets+1:(light?Math.max(2,scheme.sets-1):scheme.sets);
    const dayCount=light?Math.max(3,count-1):count;
    const list=[];
    for(let k=0;k<dayCount;k++){
      const pat=pats[k%pats.length];
      const cands=pool.filter(e=>e.pat===pat&&!list.includes(e));
      if(cands.length) list.push(cands[(i*3+k*5)%cands.length]);
    }
    let guard=0;
    while(list.length<dayCount&&guard<40){ const extra=pool[(i*3+list.length*7)%pool.length]; if(!list.includes(extra))list.push(extra); guard++; }
    if(!list.length) pool.slice(0,dayCount).forEach(e=>list.push(e));
    out.push({day:dayName, items:list.map(e=>({n:e.n, m:e.m, cue:e.cue, pat:e.pat, eq:e.eq,
      sets:daySets,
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
    const P=m.prot*meal.share, C=m.carb*meal.share, F=m.fat*meal.share;
    const items=[]; let fx={k:0,p:0,c:0,f:0}, protFoods=[], carbItem=null, fatItems=[];
    meal.items.forEach(it=>{const f=FOOD[it.f];
      if(it.role==='fixed'){const g=it.g;fx.k+=g*f.k/100;fx.p+=g*f.p/100;fx.c+=g*f.c/100;fx.f+=g*f.f/100;items.push({key:it.f,name:f.n,grams:g});}
      else if(it.role==='p') protFoods.push({it,f});
      else if(it.role==='c') carbItem={it,f};
      else if(it.role==='f') fatItems.push({it,f});});
    // بروتين: ناقص البروتين الجاي من الخضار
    const pTarget=Math.max(0,P-fx.p);
    const protGrams=protFoods.map(({it,f})=>{let g=r5((pTarget*(it.share||1))/(f.p/100)); if(f.per) g=Math.max(f.per,Math.round(g/f.per)*f.per); return g});
    const protMac=protFoods.reduce((s,{f},i)=>({k:s.k+protGrams[i]*f.k/100,p:s.p+protGrams[i]*f.p/100,c:s.c+protGrams[i]*f.c/100,f:s.f+protGrams[i]*f.f/100}),{k:0,p:0,c:0,f:0});
    // كارب: الباقي بعد الخضار والبروتين
    let carbG=0;
    if(carbItem){const f=carbItem.f; carbG=r5(Math.max(0,C-fx.c-protMac.c)/(f.c/100)); carbG=Math.min(carbG,carbItem.it.max||500); if(carbG<15)carbG=0;}
    const carbMac=carbItem&&carbG?{k:carbG*carbItem.f.k/100,p:carbG*carbItem.f.p/100,c:carbG*carbItem.f.c/100,f:carbG*carbItem.f.f/100}:{k:0,p:0,c:0,f:0};
    // لو الكارب فيه بروتين، نقلل البروتين من الأكل البروتيني (مرة واحدة كفاية)
    let protMac2=protMac;
    if(carbMac.p>3){
      const pTarget2=Math.max(0,P-fx.p-carbMac.p);
      const g2=protFoods.map(({it,f})=>{let g=r5((pTarget2*(it.share||1))/(f.p/100)); if(f.per) g=Math.max(f.per,Math.round(g/f.per)*f.per); return g});
      protMac2=protFoods.reduce((s,{f},i)=>({k:s.k+g2[i]*f.k/100,p:s.p+g2[i]*f.p/100,c:s.c+g2[i]*f.c/100,f:s.f+g2[i]*f.f/100}),{k:0,p:0,c:0,f:0});
      protGrams.splice(0,protGrams.length,...g2);
    }
    const fatRemain=Math.max(0,F-fx.f-protMac2.f-carbMac.f);
    const fatGrams=fatItems.map(({it,f})=>{const per=it.share||(1/fatItems.length);let g=r5(fatRemain*per/(f.f/100));g=Math.min(g,f.n==='زيت زيتون'?60:80);return g>=5?g:0});
    const fatMac=fatItems.reduce((s,{f},i)=>{const g=fatGrams[i]||0;return {k:s.k+g*f.k/100,p:s.p+g*f.p/100,c:s.c+g*f.c/100,f:s.f+g*f.f/100}},{k:0,p:0,c:0,f:0});
    protFoods.forEach(({f},i)=>{const g=protGrams[i]; if(g>0) items.push({key:protFoods[i].it.f,name:f.n,grams:g,note:f.unit?Math.round(g/(f.per||50))+' '+f.unit:null})});
    if(carbG) items.push({key:carbItem.it.f,name:carbItem.f.n,grams:carbG});
    fatItems.forEach(({it,f},i)=>{const g=fatGrams[i]; if(g) items.push({key:it.f,name:f.n,grams:g})});
    const tot={k:fx.k+protMac2.k+carbMac.k+fatMac.k,p:fx.p+protMac2.p+carbMac.p+fatMac.p,c:fx.c+protMac2.c+carbMac.c+fatMac.c,f:fx.f+protMac2.f+carbMac.f+fatMac.f};
    return {slot:meal.slot, target:Math.round(m.target*meal.share), kcal:Math.round(tot.k), p:Math.round(tot.p), c:Math.round(tot.c), f:Math.round(tot.f), items};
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
/* ---------- صور ورسومات ---------- */
const FOODIMG={
"egg": "https://images.unsplash.com/photo-1576343123473-0e7d3a34c5da?ixlib=rb-4.1.0&w=200&h=200&q=70&fm=jpg&fit=crop",
"chicken": "https://images.unsplash.com/photo-1668665771867-7b3b53d7597a?ixlib=rb-4.1.0&w=200&h=200&q=70&fm=jpg&fit=crop",
"rice": "https://images.unsplash.com/photo-1591535375570-5f70748e0569?ixlib=rb-4.1.0&w=200&h=200&q=70&fm=jpg&fit=crop",
"lentil": "https://images.unsplash.com/photo-1627054886476-0cdee47fde3d?ixlib=rb-4.1.0&w=200&h=200&q=70&fm=jpg&fit=crop",
"cottage": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.1.0&w=200&h=200&q=70&fm=jpg&fit=crop",
"yogurt": "https://images.unsplash.com/photo-1797284123275-cbf478fa2a91?ixlib=rb-4.1.0&w=200&h=200&q=70&fm=jpg&fit=crop",
"veg": "https://images.unsplash.com/photo-1562629578-da26f0c738ae?ixlib=rb-4.1.0&w=200&h=200&q=70&fm=jpg&fit=crop",
"oil": "https://images.unsplash.com/photo-1682335926245-2a6d54e07029?ixlib=rb-4.1.0&w=200&h=200&q=70&fm=jpg&fit=crop",
"milk": "https://images.unsplash.com/photo-1644902617099-1ee60442ff09?ixlib=rb-4.1.0&w=200&h=200&q=70&fm=jpg&fit=crop",
"fool": "https://images.unsplash.com/photo-1698917467449-08bcd1d9014b?ixlib=rb-4.1.0&w=200&h=200&q=70&fm=jpg&fit=crop"
};
const EXIMG={
 squat:'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?ixlib=rb-4.1.0&w=600&q=70&fm=jpg&fit=max',
 push:'https://images.unsplash.com/photo-1598971457999-ca4ef48a9a71?ixlib=rb-4.1.0&w=600&q=70&fm=jpg&fit=max',
 pull:'https://images.unsplash.com/photo-1605296867424-35fc25c9212a?ixlib=rb-4.1.0&w=600&q=70&fm=jpg&fit=max',
 hinge:'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?ixlib=rb-4.1.0&w=600&q=70&fm=jpg&fit=max',
 core:'https://images.unsplash.com/photo-1714646442330-9068099f5521?ixlib=rb-4.1.0&w=600&q=70&fm=jpg&fit=max',
 cardio:'https://images.unsplash.com/photo-1766970096320-c62c49517226?ixlib=rb-4.1.0&w=600&q=70&fm=jpg&fit=max',
 mobility:'https://images.unsplash.com/photo-1552196563-55cd4e45efb3?ixlib=rb-4.1.0&w=600&q=70&fm=jpg&fit=max',
 recovery:'https://images.unsplash.com/photo-1552196563-55cd4e45efb3?ixlib=rb-4.1.0&w=600&q=70&fm=jpg&fit=max',
 band:'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?ixlib=rb-4.1.0&w=600&q=70&fm=jpg&fit=max',
 dumbbell:'https://images.unsplash.com/photo-1734630341082-0fec0e10126c?ixlib=rb-4.1.0&w=600&q=70&fm=jpg&fit=max'
};
const SECIMG={meal:'https://images.unsplash.com/photo-1543352632-5a4b24e4d2a6?ixlib=rb-4.1.0&w=1200&q=75&fm=jpg&fit=max',
 protein:'https://images.unsplash.com/photo-1766146432356-dd4201940ff9?ixlib=rb-4.1.0&w=1200&q=75&fm=jpg&fit=max',
 sleep:'https://images.unsplash.com/photo-1552650272-b8a34e21bc4b?ixlib=rb-4.1.0&w=1200&q=75&fm=jpg&fit=max',
 water:'https://images.unsplash.com/photo-1600679472233-eabc13b79f07?ixlib=rb-4.1.0&w=1200&q=75&fm=jpg&fit=max'};
const MEALICON={
 'الفطار':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></svg>',
 'الغدا':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></svg>',
 'سناك':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 7c3-3 7-2 7 2 0 4-3 8-5 10-1 1-3 1-4 0C8 17 5 13 5 9c0-4 4-5 7-2Z"/><path d="M12 7V3"/></svg>',
 'العشا':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 14a8 8 0 1 1-9-9 6.5 6.5 0 0 0 9 9Z"/></svg>'};
const eximg=e=>EXIMG[e.eq==='band'?'band':e.eq==='dumbbell'?'dumbbell':e.pat]||EXIMG.core;

/* ---------- رسومات بيانية (SVG) ---------- */
function donutChart(parts,totalKcal,centerTop,centerSub){
  const r=54,C=2*Math.PI*r;let off=0;
  const arcs=parts.map(p=>{const len=C*(p.kcal/totalKcal);
    const s=`<circle cx="80" cy="80" r="${r}" fill="none" stroke="${p.color}" stroke-width="24" stroke-dasharray="${len.toFixed(1)} ${(C-len).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 80 80)"/>`;
    off+=len;return s}).join('');
  return `<div class="chart-donut"><svg viewBox="0 0 160 160" role="img" aria-label="توزيع الماكروز">
    <circle cx="80" cy="80" r="${r}" fill="none" stroke="#EDEBE3" stroke-width="24"/>${arcs}
    <text x="80" y="76" text-anchor="middle" font-size="17" font-weight="900" fill="#0A0B0E">${centerTop}</text>
    <text x="80" y="94" text-anchor="middle" font-size="9" fill="#6E6F76">${centerSub}</text></svg>
   <ul class="legend">${parts.map(p=>`<li><i style="background:${p.color}"></i><span>${p.label}</span><b>${p.grams} جم · ${Math.round(p.kcal/totalKcal*100)}%</b></li>`).join('')}</ul></div>`;
}
function gaugeChart(target,tdee){
  const diff=target-tdee, max=Math.max(target,tdee)*1.12, w=Math.min(100,(target/max)*100), m=(tdee/max)*100;
  const surplus=diff>=0;
  return `<div class="chart-gauge">
    <div class="gauge-track"><div class="gauge-fill ${surplus?'up':'down'}" style="width:${w}%"></div>
      <div class="gauge-mark" style="inset-inline-start:${m}%"><span>TDEE ${num(tdee)}</span></div></div>
    <div class="gauge-labels"><span>هدفك ${num(target)} سعرة</span><b class="${surplus?'up':'down'}">${surplus?'فائض +':'عجز −'}${num(Math.abs(diff))} سعرة/يوم</b></div>
    <p class="muted">${surplus?'بتاكل أكتر من احتياجك عشان تبني عضل — الزيادة محسوبة عشان تبقى دهون قليلة.':'بتاكل أقل من احتياجك عشان تخس دهون — العجز معتدل عشان تحافظ على عضلاتك.'}</p>
  </div>`;
}
function mealBars(meals,target){
  const max=Math.max(...meals.map(m=>m.kcal),target);
  return `<div class="chart-bars">${meals.map(m=>{const pct=Math.round(m.kcal/max*100),tp=Math.round(target*0.25/max*100);
    return `<div class="bar-row"><span class="bar-label">${m.slot}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div><div class="bar-target" style="inset-inline-start:${tp}%"></div></div>
      <b class="bar-val">${num(m.kcal)}</b></div>`}).join('')}
    <p class="muted">كل عمود = سعرات وجبة. الخط المتقطع = متوسط نصيب الوجبة من هدفك اليومي (${num(target)} سعرة).</p></div>`;
}
function volumeBars(days){
  const vols=days.map(d=>({label:d.day.replace(/\s*[AB]$/,''), sets:d.items.reduce((s,i)=>s+(+i.sets||0),0), n:d.items.length}));
  const max=Math.max(...vols.map(v=>v.sets),1);
  return `<div class="chart-cols">${vols.map((v,i)=>`<div class="col"><div class="col-bar" style="height:${Math.round(v.sets/max*100)}%"><span>${v.sets}</span></div>
     <div class="col-label">${i+1}</div><div class="col-sub">${v.n} تمرين</div></div>`).join('')}
    <p class="muted">توزيع الأسبوع: ارتفاع العمود = مجموع المجموعات في اليوم. الأيام مرقّمة بنفس ترتيب الجداول تحت.</p></div>`;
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
  const macros=[{label:'بروتين',grams:m.prot,kcal:m.protK,color:'#0A0B0E'},{label:'كارب',grams:m.carb,kcal:m.carbK,color:'#C9F227'},{label:'دهون',grams:m.fat,kcal:m.fatK,color:'#FF8A5B'}];
  $('#plan').innerHTML=`
  <div class="plan-hero reveal">
    <div class="plan-hero-copy">
      <span class="eyebrow">خطتك جاهزة</span>
      <h1>خطة ${goalTxt}</h1>
      <div class="chips">
        <span>${lvlTxt}</span><span>${d.days} أيام / أسبوع</span><span>${placeTxt}</span><span>${d.duration} دقيقة</span><span>${dayTxt}</span>
      </div>
    </div>
    <div class="kcal-box">
      <div class="kcal-lab">سعراتك اليومية</div>
      <div class="kcal-num">${num(m.target)}</div>
      <div class="kcal-sub">سعرة حرارية / يوم</div>
      <button class="btn btn-volt btn-block no-print" style="margin-top:1rem" onclick="window.print()">اطبع / احفظ PDF</button>
    </div>
  </div>
  ${warn.length?`<div class="warn reveal">${warn.map(w=>`<p>⚠️ ${w}</p>`).join('')}</div>`:''}
  <section class="stats reveal">
    <div class="stat"><b>${num(m.bmr)}</b><span>BMR — احتياج جسمك في الراحة</span></div>
    <div class="stat"><b>${num(m.tdee)}</b><span>TDEE — احتياجك مع نشاطك (معامل ${m.act})</span></div>
    <div class="stat"><b>${m.bmi}</b><span>مؤشر كتلة الجسم — ${bmiLabel(m.bmi)}</span></div>
    <div class="stat"><b>${num(m.water)} مل</b><span>مية في اليوم</span></div>
  </section>
  <section class="reveal">
    <div class="sec-head"><div><span class="eyebrow">أرقامك</span><h2>السعرات والماكروز</h2></div>
      <p>${d.goal==='bulk'?'فايض '+num(m.target-m.tdee)+' سعرة فوق احتياجك.':d.goal==='cut'?'عجز '+num(m.tdee-m.target)+' سعرة تحت احتياجك.':'سعراتك مساوية لاحتياجك.'} بروتين ${(m.prot/(+d.weight)).toFixed(1)} جم لكل كيلو من وزنك.</p></div>
    <div class="charts-2">
      <div class="card chart-card"><h3>توزيع الماكروز</h3>${donutChart(macros,m.protK+m.carbK+m.fatK,num(m.target),'سعرة/يوم')}</div>
      <div class="card chart-card"><h3>هدفك مقابل TDEE</h3>${gaugeChart(m.target,m.tdee)}</div>
    </div>
  </section>
  <section class="reveal">
    <div class="sec-head"><div><span class="eyebrow">الأكل</span><h2>وجباتك المصرية بالجرامات</h2></div>
      <p>أربع وجبات من الأكل المتاح والرخيص — من غير مكملات. الجرامات محسوبة على ماكروزك.</p></div>
    <div class="card chart-card" style="margin-bottom:1rem"><h3>سعرات كل وجبة</h3>${mealBars(ml,m.target)}</div>
    <div class="meals">${ml.map(x=>`<div class="meal">
      <div class="meal-head"><span class="meal-ico">${MEALICON[x.slot]||''}</span><h4>${x.slot}</h4><span>${num(x.kcal)} سعرة</span></div>
      <ul>${x.items.map(i=>`<li>${FOODIMG[i.key]?`<img class="food-img" src="${FOODIMG[i.key]}" alt="${i.name}" loading="lazy">`:''}<b>${i.name}</b><span>${i.grams} جم${i.note?` (${i.note})`:''}</span></li>`).join('')}</ul>
      <div class="meal-macros"><span>بروتين ${x.p}</span><span>كارب ${x.c}</span><span>دهون ${x.f}</span></div></div>`).join('')}</div>
    <div class="card total-line"><b>إجمالي اليوم: ${num(ml.reduce((s,x)=>s+x.kcal,0))} سعرة</b><span>بروتين ${ml.reduce((s,x)=>s+x.p,0)} جم · كارب ${ml.reduce((s,x)=>s+x.c,0)} جم · دهون ${ml.reduce((s,x)=>s+x.f,0)} جم</span></div>
  </section>
  <section class="reveal">
    <div class="sec-head"><div><span class="eyebrow">التمرين</span><h2>خطة ${d.days} أيام في الأسبوع</h2></div>
      <p>${(()=>{const s=tr.days.flatMap(x=>x.items.map(i=>+i.sets||0)).filter(Boolean);const lo=Math.min(...s),hi=Math.max(...s);return (lo===hi?lo:lo+'–'+hi)+' مجموعات × '+tr.scheme.reps+' تكرار';})()}${d.goal==='cut'?' + '+tr.cardio+' دقيقة كارديو في آخر التمرين':''}. راحة: ${tr.scheme.rest}.</p></div>
    <div class="card chart-card" style="margin-bottom:1rem"><h3>حجم التمرين على الأسبوع</h3>${volumeBars(tr.days)}</div>
    <div class="card warm"><b>التسخين قبل كل يوم (٥–٨ دقايق):</b> ${tr.warm.map(w=>w.n).join(' + ')}</div>
    <div class="days">${tr.days.map((day,i)=>`<div class="day">
      <div class="day-head"><h4>اليوم ${i+1} — ${day.day}</h4><span>${day.items.length} تمرين · ${day.items.reduce((s,x)=>s+(+x.sets||0),0)} مجموعة</span></div>
      ${day.items.map(it=>`<div class="ex">
        <img class="ex-img" src="${EXIMG[it.pat]||EXIMG.core}" alt="${it.n}" loading="lazy">
        <div class="ex-body"><div class="ex-top"><b>${it.n}</b><span>${it.sets} × ${it.reps}</span></div>
        <div class="ex-meta">${it.m||''} · راحة ${it.rest}</div><div class="ex-cue">${it.cue}</div></div></div>`).join('')}
      </div>`).join('')}</div>
  </section>
  <section class="reveal">
    <div class="sec-head"><div><span class="eyebrow">بالعربي</span><h2>اعرف إيه اللي بتعمله</h2></div></div>
    <div class="guide-grid">
      <div class="card"><h3>${GUIDE[d.goal].title}</h3>${GUIDE[d.goal].body.map(p=>`<p>${p}</p>`).join('')}
        <ul>${GUIDE[d.goal].tips.map(t=>`<li>${t}</li>`).join('')}</ul></div>
      <div class="card"><h3>${GUIDE.nutrition.title}</h3>${GUIDE.nutrition.body.map(p=>`<p>${p}</p>`).join('')}
        <ul>${GUIDE.nutrition.tips.map(t=>`<li>${t}</li>`).join('')}</ul></div>
    </div>
    <div class="illus-row">
      <figure class="illus"><img src="${SECIMG.meal}" alt="وجبة متوازنة" loading="lazy"><figcaption>طبقك: نص خضار + ربع بروتين + ربع كارب</figcaption></figure>
      <figure class="illus"><img src="${SECIMG.sleep}" alt="نوم واستشفاء" loading="lazy"><figcaption>النوم ٧–٩ ساعات = بناء عضل وتركيز أحسن</figcaption></figure>
      <figure class="illus"><img src="${SECIMG.water}" alt="مية" loading="lazy"><figcaption>${num(m.water)} مل مية في اليوم</figcaption></figure>
    </div>
  </section>
  <div class="no-print cta-row">
    <button class="btn btn-volt" onclick="window.print()">اطبع / احفظ الخطة PDF</button>
    <a class="btn btn-ghost" href="progress.html">سجّل تقدمك</a>
    <a class="btn btn-ghost" href="form.html">عدّل بياناتك</a>
  </div>`;
  $('#plan-meta').textContent='خطة '+goalTxt+' — '+new Date().toLocaleDateString('ar-EG');
  revealInit();
}
function revealInit(){
  const els=$$('.reveal');
  if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return;}
  const io=new IntersectionObserver((en)=>en.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.08});
  els.forEach(e=>io.observe(e));
}

/* ---------- متابعة التقدم ---------- */
function pageProgress(){
  const d=get('mz_data',null);
  const m=d?calculate(d):null;
  const log=get('mz_log',[]).sort((x,y)=>x.date.localeCompare(y.date));
  const start=log[0], last=log[log.length-1];
  const diff=start&&last?+(last.weight-start.weight).toFixed(1):0;
  const rate=m?m.weekly:0;
  const goalW=m&&last?+(last.weight+(d.goal==='cut'?-4*(m.tdee-m.target)/7700*1:0)).toFixed(1):null;
  const cards=log.length?`
    <div class="grid-4" style="padding-top:1.2rem">
      <div class="stat"><b>${start.weight} كجم</b><span>أول قياس — ${start.date}</span></div>
      <div class="stat"><b>${last.weight} كجم</b><span>آخر قياس — ${last.date}</span></div>
      <div class="stat"><b style="color:${diff<0?'#1B7F4B':diff>0?'#B45309':'inherit'}">${diff>0?'+':''}${diff} كجم</b><span>التغيير من أول قياس</span></div>
      <div class="stat"><b>${m?m.bmi:'—'}</b><span>مؤشر كتلة الجسم الحالي${m?' — '+bmiLabel(m.bmi):''}</span></div>
    </div>`:'';
  $('#prog').innerHTML=`
   <div class="plan-top" style="grid-template-columns:1.3fr .7fr">
     <div><span class="eyebrow">متابعة</span><h1 style="font-size:clamp(1.5rem,3.4vw,2.2rem)">تقدّمك بالوقت</h1>
       <p style="color:#C9CACF;margin-top:.5rem">سجّل وزنك وقياساتك كل أسبوع. الرسم بيلاقي الاتجاه لوحده، وبتحسب الفرق عن هدفك.</p></div>
     <div class="kcal-box"><div style="font-size:.85rem;color:#C9CACF">المعدل المستهدف من خطتك</div>
       <div class="kcal-num" style="font-size:1.8rem">${rate>0?'+':''}${rate} كجم</div>
       <div style="font-size:.8rem;color:#9EA0A8">في الأسبوع (${d?{bulk:'تضخيم',cut:'تنشيف',maintain:'حفاظ'}[d.goal]:'مفيش خطة لسه'})</div></div>
   </div>
   ${cards}
   ${log.length?`<section style="padding-top:1.5rem"><div class="card">${chart(log,rate)}</div></section>`:''}
   <section style="padding-top:1.5rem"><div class="card">
     <h3>سجّل قياس جديد</h3>
     <form id="logform" class="form-grid" style="margin-top:.8rem">
       <div class="field"><label for="ldate">التاريخ</label><input id="ldate" name="date" type="date" value="${new Date().toISOString().slice(0,10)}"></div>
       <div class="field"><label for="lweight">الوزن (كجم)</label><input id="lweight" name="weight" type="number" step="0.1" inputmode="decimal" placeholder="70" required></div>
       <div class="field"><label for="lwaist">محيط الوسط (سم) — اختياري</label><input id="lwaist" name="waist" type="number" step="0.5" inputmode="decimal" placeholder="80"></div>
       <div class="field"><label for="lchest">محيط الصدر/الكتف (سم) — اختياري</label><input id="lchest" name="chest" type="number" step="0.5" inputmode="decimal" placeholder="100"></div>
       <div class="field full"><button class="btn btn-volt" type="submit">أضف القياس</button></div>
     </form>
   </div></section>
   ${log.length?`<section style="padding-top:1.5rem"><div class="card"><h3>كل القياسات</h3>
     <table class="logtable"><thead><tr><th>التاريخ</th><th>الوزن</th><th>الوسط</th><th>الصدر</th><th></th></tr></thead><tbody>
     ${log.slice().reverse().map((e,i)=>`<tr><td>${e.date}</td><td>${e.weight} كجم</td><td>${e.waist?e.waist+' سم':'—'}</td><td>${e.chest?e.chest+' سم':'—'}</td><td><button class="linkish" onclick="delLog('${e.date}')">حذف</button></td></tr>`).join('')}
     </tbody></table></div></section>`:'<p style="color:var(--muted);margin-top:1.2rem">لسه مفيش قياسات. ابدأ بقياس واحد النهاردة.</p>'}
   <div class="no-print" style="display:flex;gap:.8rem;justify-content:center;margin:2rem 0;flex-wrap:wrap">
     ${d?'<a class="btn btn-ghost" href="plan.html">ارجع لخطتي</a>':'<a class="btn btn-volt" href="form.html">اعمل خطتك الأول</a>'}
   </div>`;
  $('#logform').onsubmit=e=>{e.preventDefault();const f=e.target;
    const w=+f.weight.value; if(!(w>=25&&w<=300)){alert('اكتب وزن صحيح');return;}
    const entry={date:f.date.value||new Date().toISOString().slice(0,10),weight:+w.toFixed(1),
      waist:f.waist.value?+f.waist.value:null, chest:f.chest.value?+f.chest.value:null};
    const all=get('mz_log',[]).filter(x=>x.date!==entry.date); all.push(entry); set('mz_log',all); pageProgress();
  };
}
function delLog(date){set('mz_log',get('mz_log',[]).filter(x=>x.date!==date));pageProgress();}
function chart(log,rate){
  const W=640,H=260,P=42;
  const ws=log.map(l=>l.weight);
  const proj=[]; if(rate){let w=ws[ws.length-1]; for(let i=1;i<=8;i++){proj.push(+(w+rate*i).toFixed(1));}}
  const all=ws.concat(proj.length?proj:[ws[ws.length-1]]);
  let min=Math.min(...all),max=Math.max(...all); if(max-min<2){min-=1;max+=1}
  min=Math.floor(min-0.5);max=Math.ceil(max+0.5);
  const n=ws.length+ (proj.length?8:0);
  const x=i=>P+(i/(Math.max(1,n-1)))*(W-P-16);
  const y=v=>H-P-((v-min)/(max-min))*(H-P-30);
  const path=ws.map((w,i)=>`${i?'L':'M'}${x(i).toFixed(1)},${y(w).toFixed(1)}`).join(' ');
  const projPath=proj.length?`M${x(ws.length-1)},${y(ws[ws.length-1])} `+proj.map((w,i)=>`L${x(ws.length+i).toFixed(1)},${y(w).toFixed(1)}`).join(' '):'';
  const grid=[0,.25,.5,.75,1].map(f=>{const v=min+(max-min)*f;return `<line x1="${P}" y1="${y(v)}" x2="${W-16}" y2="${y(v)}" stroke="#EDEBE3"/><text x="${P-8}" y="${y(v)+4}" font-size="10" fill="#9EA0A8" text-anchor="end">${v.toFixed(0)}</text>`}).join('');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">
    ${grid}
    ${projPath?`<path d="${projPath}" fill="none" stroke="#C9F227" stroke-width="2.5" stroke-dasharray="6 5"/>`:''}
    <path d="${path}" fill="none" stroke="#0A0B0E" stroke-width="3" stroke-linejoin="round"/>
    ${ws.map((w,i)=>`<circle cx="${x(i)}" cy="${y(w)}" r="4.5" fill="#0A0B0E"/><text x="${x(i)}" y="${H-16}" font-size="9" fill="#9EA0A8" text-anchor="middle">${log[i].date.slice(5)}</text>`).join('')}
    ${proj.length?`<text x="${W-20}" y="${y(proj[proj.length-1])-8}" font-size="10" fill="#8AA300" text-anchor="end">المسار المتوقع</text>`:''}
  </svg><p style="font-size:.82rem;color:var(--muted)">الخط الأسود = وزنك المسجل. الخط المتقطع = المسار المتوقع حسب معدل خطتك.</p>`;
}
