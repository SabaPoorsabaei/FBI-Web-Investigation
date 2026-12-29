const $=s=>document.querySelector(s);
const views=["loginView","agentView","examView","waitingView","resultView","adminView"];
const state={agent:null,admin:false,contest:"paused",questions:[],index:0,answers:{},seconds:5400,timer:null,students:[]};
const demoQuestions=[
  {
    "type": "HTML",
    "q": "کدام ساختار، سند HTML5 را به‌درستی آغاز می‌کند؟",
    "opts": [
      "<html><head><body>",
      "<!DOCTYPE html><html><head><body>",
      "<doctype html><body>",
      "<html5>"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "کدام عنصر برای محتوای مستقل و قابل انتشار مجدد مناسب است؟",
    "opts": [
      "<section>",
      "<article>",
      "<aside>",
      "<main>"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "کاربرد ویژگی `alt` در عنصر تصویر چیست؟",
    "opts": [
      "تنظیم اندازه تصویر",
      "ارائه متن جایگزین",
      "بارگذاری تنبل تصویر",
      "تعیین عنوان صفحه"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "برای اتصال فایل CSS خارجی از کدام عنصر استفاده می‌شود؟",
    "opts": [
      "<style>",
      "<css>",
      "<link>",
      "<script>"
    ],
    "a": 2
  },
  {
    "type": "HTML",
    "q": "کدام ویژگی باید در یک سند برای هر عنصر یکتا باشد؟",
    "opts": [
      "class",
      "id",
      "role",
      "name"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "کدام ورودی برای انتخاب یک گزینه از میان چند گزینه مناسب است؟",
    "opts": [
      "checkbox",
      "radio",
      "range",
      "color"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "برای تعریف متن جایگزین در صورت پشتیبانی‌نشدن عنصر ویدئو از کدام ساختار استفاده می‌شود؟",
    "opts": [
      "متن داخل video",
      "ویژگی alt روی video",
      "عنصر fallback",
      "ویژگی placeholder"
    ],
    "a": 0
  },
  {
    "type": "HTML",
    "q": "کدام عنصر معنای محتوای ناوبری سایت را مشخص می‌کند؟",
    "opts": [
      "<menu>",
      "<nav>",
      "<aside>",
      "<header>"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "کدام ویژگی باعث می‌شود یک ورودی قبل از ارسال فرم اجباری باشد؟",
    "opts": [
      "validate",
      "required",
      "mandatory",
      "needed"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "برای ارتباط دادن label با input از چه ویژگی‌ای استفاده می‌شود؟",
    "opts": [
      "name",
      "for و id",
      "target و id",
      "aria-label و name"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "کدام عنصر برای داده‌های جدولی مناسب است؟",
    "opts": [
      "<grid>",
      "<table>",
      "<layout>",
      "<data>"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "ویژگی `defer` در script خارجی چه رفتاری دارد؟",
    "opts": [
      "اجرای فوری هنگام دانلود",
      "اجرای پس از parse شدن HTML و به ترتیب سند",
      "اجرای فقط هنگام کلیک",
      "جلوگیری از دانلود اسکریپت"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "کدام عنصر برای نمایش محتوای تکمیلی مستقل از محتوای اصلی مناسب‌تر است؟",
    "opts": [
      "<aside>",
      "<strong>",
      "<summary>",
      "<label>"
    ],
    "a": 0
  },
  {
    "type": "HTML",
    "q": "برای باز کردن لینک در تب جدید کدام مقدار target رایج است؟",
    "opts": [
      "_self",
      "_parent",
      "_blank",
      "_topmost"
    ],
    "a": 2
  },
  {
    "type": "HTML",
    "q": "کدام ویژگی در input نوع email اعتبارسنجی پایه قالب ایمیل را فعال می‌کند؟",
    "opts": [
      "pattern فقط",
      "type='email'",
      "validate='email'",
      "format='mail'"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "کدام عنصر محتوای اصلی و غالب صفحه را مشخص می‌کند؟",
    "opts": [
      "<body>",
      "<main>",
      "<section>",
      "<article>"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "کاربرد `aria-label` چیست؟",
    "opts": [
      "تغییر ظاهر عنصر",
      "نام قابل‌دسترسی برای فناوری‌های کمکی",
      "افزودن tooltip اجباری",
      "جایگزینی متن عنصر در DOM"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "کدام ویژگی در img برای بارگذاری تنبل استفاده می‌شود؟",
    "opts": [
      "async",
      "defer",
      "loading='lazy'",
      "fetch='later'"
    ],
    "a": 2
  },
  {
    "type": "HTML",
    "q": "کدام عنصر برای گروه‌بندی گزینه‌های یک select به کار می‌رود؟",
    "opts": [
      "<options>",
      "<optgroup>",
      "<fieldset>",
      "<datalist>"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "برای مشخص‌کردن زبان اصلی محتوای صفحه بهتر است از کجا استفاده شود؟",
    "opts": [
      "meta name='language'",
      "ویژگی lang روی html",
      "ویژگی charset",
      "ویژگی dir روی body"
    ],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "کدام عنصر برای محتوای اصلی و یکتای صفحه مناسب‌تر است؟",
    "opts": ["<section>", "<main>", "<aside>", "<footer>"],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "برای اتصال برچسب به فیلد فرم از کدام ویژگی استفاده می‌شود؟",
    "opts": ["for", "name", "target", "action"],
    "a": 0
  },
  {
    "type": "HTML",
    "q": "کدام ویژگی باعث می‌شود ورودی فرم اجباری باشد؟",
    "opts": ["checked", "selected", "required", "readonly"],
    "a": 2
  },
  {
    "type": "HTML",
    "q": "برای ساخت فهرست شماره‌دار از کدام عنصر استفاده می‌شود؟",
    "opts": ["<ul>", "<ol>", "<li>", "<dl>"],
    "a": 1
  },
  {
    "type": "HTML",
    "q": "کدام ویژگی برای باز کردن لینک در زبانه جدید به کار می‌رود؟",
    "opts": ["rel='_blank'", "target='_blank'", "newtab='true'", "open='new'"],
    "a": 1
  },
  {
    "type": "CSS",
    "q": "کدام واحد نسبت به اندازه فونت عنصر ریشه سنجیده می‌شود؟",
    "opts": ["em", "rem", "%", "vw"],
    "a": 1
  },
  {
    "type": "CSS",
    "q": "در Flexbox کدام ویژگی راستای اصلی را تعیین می‌کند؟",
    "opts": ["align-items", "justify-content", "flex-direction", "align-content"],
    "a": 2
  },
  {
    "type": "CSS",
    "q": "کدام انتخابگر فقط عناصر دارای هر دو کلاس card و active را هدف می‌گیرد؟",
    "opts": [".card .active", ".card, .active", ".card.active", "#card.active"],
    "a": 2
  },
  {
    "type": "CSS",
    "q": "برای جلوگیری از سرریز محتوای یک جعبه کدام ویژگی کاربرد دارد؟",
    "opts": ["overflow", "position", "float", "visibility"],
    "a": 0
  },
  {
    "type": "CSS",
    "q": "کدام قانون در حالت عادی اولویت بیشتری دارد؟",
    "opts": ["p", ".note", "#intro", "section p"],
    "a": 2
  },
  {
    "type": "PRACTICAL",
    "q": "چالش عملی ۱: کارت پرونده محرمانه",
    "task": "یک کارت شامل عنوان، توضیح، برچسب وضعیت و دکمه بسازید. از کلاس‌های مستقل استفاده کنید.",
    "starter": "<article class='dossier'>\\n  <span class='tag'>محرمانه</span>\\n  <h2>پرونده شماره ۷۲</h2>\\n  <p>گزارش وضعیت عملیات را مشاهده کنید.</p>\\n  <button>باز کردن پرونده</button>\\n</article>",
    "a": null
  },
  {
    "type": "PRACTICAL",
    "q": "چالش عملی ۲: نوار ناوبری واکنش‌گرا",
    "task": "یک nav با لوگو و سه لینک بسازید. در موبایل لینک‌ها زیر هم قرار بگیرند.",
    "starter": "<nav class='nav'>\\n  <strong>CYBER UNIT</strong>\\n  <div class='links'><a href='#'>خانه</a><a href='#'>پرونده‌ها</a><a href='#'>تماس</a></div>\\n</nav>",
    "a": null
  },
  {
    "type": "PRACTICAL",
    "q": "چالش عملی ۳: فرم ورود",
    "task": "فرمی با نام کاربری، رمز عبور و دکمه ورود بسازید. برای هر ورودی label مرتبط قرار دهید.",
    "starter": "<form class='login-form'>\\n  <label for='user'>نام کاربری</label>\\n  <input id='user' required>\\n  <label for='pass'>رمز عبور</label>\\n  <input id='pass' type='password' required>\\n  <button>ورود</button>\\n</form>",
    "a": null
  },
  {
    "type": "PRACTICAL",
    "q": "چالش عملی ۴: داشبورد دو ستونه",
    "task": "دو کارت اطلاعاتی بسازید که در دسکتاپ دو ستون و در موبایل یک ستون شوند.",
    "starter": "<main class='dashboard'>\\n  <section>وضعیت سامانه</section>\\n  <section>گزارش عملیات</section>\\n</main>",
    "a": null
  },
  {
    "type": "PRACTICAL",
    "q": "چالش عملی ۵: جدول مأموران",
    "task": "جدولی با ستون‌های نام، شناسه، وضعیت و امتیاز بسازید و حداقل دو ردیف داده داشته باشید.",
    "starter": "<table>\\n  <thead><tr><th>نام</th><th>شناسه</th><th>وضعیت</th><th>امتیاز</th></tr></thead>\\n  <tbody><tr><td>آرمان</td><td>FBI-01</td><td>فعال</td><td>۸۵</td></tr><tr><td>سارا</td><td>FBI-02</td><td>آماده</td><td>۹۲</td></tr></tbody>\\n</table>",
    "a": null
  },
  {
    "type": "PRACTICAL",
    "q": "چالش عملی ۶: هشدار امنیتی",
    "task": "یک باکس هشدار با آیکون یا نماد، تیتر و متن بسازید. با CSS حاشیه قرمز و پس‌زمینه تیره بدهید.",
    "starter": "<aside class='alert'>\\n  <strong>⚠ هشدار امنیتی</strong>\\n  <p>دسترسی به این بخش محدود است.</p>\\n</aside>",
    "a": null
  },
  {
    "type": "PRACTICAL",
    "q": "چالش عملی ۷: گالری Grid",
    "task": "چهار کارت تصویری/متنی بسازید که با CSS Grid در دو ستون نمایش داده شوند و در موبایل تک‌ستونه شوند.",
    "starter": "<div class='gallery'>\\n  <article>پرونده ۱</article><article>پرونده ۲</article>\\n  <article>پرونده ۳</article><article>پرونده ۴</article>\\n</div>",
    "a": null
  },
  {
    "type": "PRACTICAL",
    "q": "چالش عملی ۸: دکمه با حالت hover",
    "task": "یک دکمه طراحی کنید که هنگام hover رنگ و اندازه‌اش با transition به‌آرامی تغییر کند.",
    "starter": "<button class='action-btn'>اجرای عملیات</button>",
    "a": null
  },
  {
    "type": "PRACTICAL",
    "q": "چالش عملی ۹: پروفایل مأمور",
    "task": "یک کارت پروفایل شامل نام، شناسه مأمور، سطح دسترسی و وضعیت آنلاین طراحی کنید.",
    "starter": "<section class='profile'>\\n  <div class='avatar'>A</div>\\n  <h2>مأمور آرمان</h2>\\n  <p>شناسه: FBI-7K29Q</p>\\n  <span>● آنلاین</span>\\n</section>",
    "a": null
  },
  {
    "type": "PRACTICAL",
    "q": "چالش عملی ۱۰: صفحه معرفی واکنش‌گرا",
    "task": "یک بخش hero با تیتر، توضیح و دکمه بسازید. در موبایل متن وسط‌چین و اندازه تیتر کوچک‌تر شود.",
    "starter": "<section class='hero'>\\n  <div><h1>مرکز عملیات سایبری</h1><p>امنیت، دقت و آمادگی.</p><button>ورود به سامانه</button></div>\\n</section>",
    "a": null
  }
];
function show(id){views.forEach(v=>$("#"+v).classList.toggle("hidden",v!==id));window.scrollTo(0,0)}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2800)}
function api(action,data={}){const url=window.FBI_CONFIG?.API_URL||"";if(!url||url.includes("PASTE_"))return Promise.reject(new Error("اتصال Google Apps Script تنظیم نشده است."));const token=sessionStorage.getItem("fbi_session_token")||"";return fetch(url,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action,...data,token})}).then(r=>r.json()).then(r=>{if(!r.ok)throw Error(r.error||"خطا در ارتباط با سرور");return r.data})}
function isDemo(){return window.FBI_CONFIG?.DEMO_MODE!==false}
function clock(){const d=new Date();$("#clock").textContent=d.toLocaleTimeString("en-GB",{hour12:false})}
setInterval(clock,1000);clock();
$("#loginForm").addEventListener("submit",async e=>{e.preventDefault();const code=$("#agentCode").value.trim().toUpperCase();try{let a;if(isDemo()){a={name:"مأمور آزمایشی",code};}else {a=await api("studentLogin",{code});if(a.token)sessionStorage.setItem("fbi_session_token",a.token);const st=await api("studentStatus");state.contest=st.contestStatus||"paused";}state.agent=a;$("#agentName").textContent=a.name;$("#agentId").textContent=a.code;$("#agentStatus").textContent=state.contest==="running"?"عملیات فعال":"در انتظار";$("#startMission").disabled=state.contest!=="running";$("#missionHint").textContent=state.contest==="running"?"فرمان شروع صادر شده است.":"شروع مأموریت پس از اعلام فرماندهی فعال می‌شود.";show("agentView");}catch(err){toast(err.message)}});
$("#adminAccess").onclick=()=>$("#adminModal").classList.remove("hidden");$("#closeAdminModal").onclick=()=>$("#adminModal").classList.add("hidden");
$("#adminLoginForm").addEventListener("submit",async e=>{e.preventDefault();const pin=$("#adminPassword").value;try{if(isDemo()){if(pin!=="FBI2026")throw Error("رمز آزمایشی نادرست است. (FBI2026)");state.admin=true;state.students=JSON.parse(localStorage.getItem("fbiStudents")||"[]");}else{const auth=await api("adminLogin",{pin});if(auth.token)sessionStorage.setItem("fbi_session_token",auth.token);state.admin=true;await refreshAdmin()}$("#adminModal").classList.add("hidden");$("#adminPassword").value="";renderRoster();renderContest();show("adminView")}catch(err){toast(err.message)}});
$("#logoutAgent").onclick=()=>{state.agent=null;sessionStorage.removeItem("fbi_session_token");show("loginView")};$("#logoutAdmin").onclick=()=>{state.admin=false;sessionStorage.removeItem("fbi_session_token");show("loginView")};
$("#beginContest").onclick=async()=>{try{if(!isDemo())await api("adminControl",{status:"running"});state.contest="running";renderContest();$("#agentStatus").textContent="عملیات فعال";$("#startMission").disabled=false;$("#missionHint").textContent="فرمان شروع صادر شده است. آماده اعزام باشید." ;toast("فرمان شروع مسابقه صادر شد.")}catch(e){toast(e.message)}};
$("#endContest").onclick=async()=>{if(!confirm("مسابقه پایان یابد و نتایج منتشر شود؟"))return;try{if(!isDemo())await api("adminControl",{status:"ended"});state.contest="ended";renderContest();toast("مسابقه پایان یافت. نتایج منتشر شدند.")}catch(e){toast(e.message)}};
function renderContest(){$("#contestStatus").textContent=state.contest==="running"?"در حال اجرا":state.contest==="ended"?"پایان‌یافته":"متوقف";$("#contestStatus").style.color=state.contest==="running"?"var(--green)":state.contest==="ended"?"#80b5de":"#d4ae67"}
$("#generateCode").onclick=()=>{$("#newStudentCode").value="FBI-"+Math.random().toString(36).slice(2,7).toUpperCase()};
$("#addStudentForm").addEventListener("submit",async e=>{e.preventDefault();const student={name:$("#newStudentName").value.trim(),code:$("#newStudentCode").value.trim().toUpperCase(),status:"ثبت‌نام‌شده"};try{if(isDemo()){state.students.push(student);localStorage.setItem("fbiStudents",JSON.stringify(state.students))}else await api("adminAddStudent",student);renderRoster();e.target.reset();toast("مأمور با موفقیت ثبت شد.")}catch(err){toast(err.message)}});
function renderRoster(){$("#agentCount").textContent=state.students.length+" مأمور";$("#rosterBody").innerHTML=state.students.length?state.students.map(s=>`<tr><td>${escapeHtml(s.name)}</td><td dir="ltr">${escapeHtml(s.code)}</td><td>${escapeHtml(s.status||"ثبت‌نام‌شده")}</td><td>${s.submitted?"تحویل‌شده":"—"}</td><td>${s.score??"—"}</td></tr>`).join(""):'<tr><td colspan="5">هنوز مأموری ثبت نشده است.</td></tr>'}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function refreshAdmin(){const d=await api("adminDashboard");state.students=d.students||[];state.contest=d.contestStatus||"paused"}
$("#startMission").onclick=()=>{if(state.contest!=="running")return;state.questions=demoQuestions;state.index=0;state.answers={};state.seconds=5400;renderQuestion();show("examView");clearInterval(state.timer);state.timer=setInterval(()=>{state.seconds--;$("#timer").textContent=formatTime(state.seconds);if(state.seconds<=0)submitMission()},1000)};
function formatTime(s){const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),sec=s%60;return (h?String(h).padStart(2,"0")+":":"")+String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0")}
function renderQuestion(){const q=state.questions[state.index],n=state.index+1;$("#questionType").textContent=q.type==="PRACTICAL"?"PRACTICAL CHALLENGE":"KNOWLEDGE CHECK / "+q.type;$("#questionNumber").textContent=`QUESTION ${String(n).padStart(2,"0")} / 40`;$("#questionText").textContent=q.q;$("#questionBody").innerHTML="";if(q.type==="PRACTICAL"){$("#questionBody").innerHTML=`<p class="muted">${q.task}</p><textarea class="code-editor" id="codeAnswer" spellcheck="false">${state.answers[n-1]||q.starter}</textarea><iframe class="code-preview" id="preview" sandbox="allow-forms"></iframe>`;const ed=$("#codeAnswer");const update=()=>$("#preview").srcdoc=`<style>body{font-family:Arial;padding:16px}*{box-sizing:border-box}</style>${ed.value}`;ed.addEventListener("input",update);update()}else{$("#questionBody").innerHTML=`<div class="option-list">${q.opts.map((o,i)=>`<label class="option ${state.answers[n-1]===i?"selected":""}"><input type="radio" name="answer" value="${i}" ${state.answers[n-1]===i?"checked":""}><span>${escapeHtml(o)}</span></label>`).join("")}</div>`;document.querySelectorAll('input[name="answer"]').forEach(el=>el.addEventListener("change",()=>{state.answers[n-1]=Number(el.value);renderQuestionDots()}))}$("#prevQuestion").disabled=state.index===0;$("#nextQuestion").textContent=n===40?"ثبت نهایی مأموریت":"سؤال بعدی ←";renderQuestionDots();const done=Object.keys(state.answers).length;$("#progressLabel").textContent=`بخش ${n} از ۴۰` ;$("#progressPercent").textContent=Math.round(done/40*100)+"٪ تکمیل";$("#progressBar").style.width=(done/40*100)+"%"}
function renderQuestionDots(){$("#questionDots").innerHTML=state.questions.map((q,i)=>`<button class="qdot ${i===state.index?"current":state.answers[i]!==undefined?"done":""}" data-i="${i}">${String(i+1).padStart(2,"0")}</button>`).join("");document.querySelectorAll(".qdot").forEach(b=>b.onclick=()=>{savePractical();state.index=Number(b.dataset.i);renderQuestion()})}
function savePractical(){const ed=$("#codeAnswer");if(ed)state.answers[state.index]=ed.value}
$("#prevQuestion").onclick=()=>{savePractical();if(state.index>0){state.index--;renderQuestion()}};
$("#nextQuestion").onclick=()=>{savePractical();if(state.index<39){state.index++;renderQuestion()}else submitMission()};
async function submitMission(){clearInterval(state.timer);try{const payload={code:state.agent.code,answers:state.answers};if(!isDemo())await api("studentSubmit",payload);else{localStorage.setItem("fbiSubmission_"+state.agent.code,JSON.stringify({answers:state.answers,submitted:true,score:"در انتظار ارزیابی"}))}show("waitingView")}catch(e){toast(e.message);show("waitingView")}}
