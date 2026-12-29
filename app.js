
"use strict";

const $ = selector => document.querySelector(selector);

const views = [
  "loginView", "agentView", "examView",
  "waitingView", "resultView", "adminView"
];

const state = {
  agent: null,
  admin: false,
  contest: "paused",
  questions: [],
  index: 0,
  answers: {},
  seconds: 5400,
  timer: null,
  students: [],
  submitting: false,
  busy: false
};

const demoQuestions = window.FBI_PUBLIC_QUESTION_BANK || [];

function show(id) {
  views.forEach(view => {
    const element = $("#" + view);
    if (element) {
      element.classList.toggle("hidden", view !== id);
    }
  });

  // عمداً صفحه را به بالا نمی‌فرستیم.
}


function toast(message) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timeout);
  toast.timeout = setTimeout(() => el.classList.remove("show"), 2800);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[c]);
}

function isDemo() {
  return window.FBI_CONFIG?.DEMO_MODE !== false;
}

async function api(action, data = {}) {
  const url = window.FBI_CONFIG?.API_URL || "";
  if (!url || url.includes("PASTE_")) {
    throw new Error("آدرس Google Apps Script تنظیم نشده است.");
  }

  const token = sessionStorage.getItem("fbi_session_token") || "";
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action, ...data, token })
  });

  if (!response.ok) throw new Error("خطا در ارتباط با سرور.");

  const result = await response.json();
  if (!result.ok) throw new Error(result.error || "درخواست ناموفق بود.");
  return result.data;
}

function setBusy(button, busy, text) {
  if (!button) return;
  button.disabled = busy;
  if (text) button.textContent = text;
}

// ساعت
function clock() {
  const el = $("#clock");
  if (el) el.textContent = new Date().toLocaleTimeString("en-GB", {
    hour12: false
  });
}
clock();
setInterval(clock, 1000);

// ورود دانش‌آموز
$("#loginForm")?.addEventListener("submit", async event => {
  event.preventDefault();
  if (state.busy) return;

  const code = $("#agentCode").value.trim().toUpperCase();
  if (!code) return toast("کد دسترسی را وارد کنید.");

  state.busy = true;
  const button = event.submitter || $("#loginForm button[type='submit']");
  setBusy(button, true);

  try {
    let agent;

    if (isDemo()) {
      agent = { name: "مأمور آزمایشی", code };
    } else {
      agent = await api("studentLogin", { code });
      if (agent.token) {
        sessionStorage.setItem("fbi_session_token", agent.token);
      }
      const status = await api("studentStatus");
      state.contest = status.contestStatus || "paused";
    }

    state.agent = agent;
    $("#agentName").textContent = agent.name || "مأمور";
    $("#agentId").textContent = agent.code || code;
    updateAgentStatus();
    show("agentView");
  } catch (error) {
    toast(error.message);
  } finally {
    state.busy = false;
    setBusy(button, false);
  }
});

function updateAgentStatus() {
  const active = state.contest === "running";
  if ($("#agentStatus")) {
    $("#agentStatus").textContent = active ? "عملیات فعال" : "در انتظار";
  }
  if ($("#startMission")) $("#startMission").disabled = !active;
  if ($("#missionHint")) {
    $("#missionHint").textContent = active
      ? "فرمان شروع صادر شده است. آماده اعزام باشید."
      : "شروع مأموریت پس از اعلام فرماندهی فعال می‌شود.";
  }
}

// پنل ورود فرماندهی
$("#adminAccess")?.addEventListener("click", () => {
  $("#adminModal")?.classList.remove("hidden");
});

$("#closeAdminModal")?.addEventListener("click", () => {
  $("#adminModal")?.classList.add("hidden");
});

$("#adminLoginForm")?.addEventListener("submit", async event => {
  event.preventDefault();
  if (state.busy) return;

  const pin = $("#adminPassword").value;
  const button = event.submitter || $("#adminLoginForm button[type='submit']");
  state.busy = true;
  setBusy(button, true);

  try {
    if (isDemo()) {
      if (pin !== "FBI2026") throw new Error("رمز آزمایشی نادرست است.");
      state.admin = true;
      state.students = JSON.parse(localStorage.getItem("fbiStudents") || "[]");
    } else {
      const auth = await api("adminLogin", { pin });
      if (auth.token) {
        sessionStorage.setItem("fbi_session_token", auth.token);
      }
      state.admin = true;
      await refreshAdmin();
    }

    $("#adminModal")?.classList.add("hidden");
    $("#adminPassword").value = "";
    renderRoster();
    renderContest();
    show("adminView");
  } catch (error) {
    toast(error.message);
  } finally {
    state.busy = false;
    setBusy(button, false);
  }
});

// خروج
$("#logoutAgent")?.addEventListener("click", () => {
  stopTimer();
  state.agent = null;
  sessionStorage.removeItem("fbi_session_token");
  show("loginView");
});

$("#logoutAdmin")?.addEventListener("click", () => {
  state.admin = false;
  sessionStorage.removeItem("fbi_session_token");
  show("loginView");
});

// وضعیت مسابقه
function renderContest() {
  const el = $("#contestStatus");
  if (!el) return;

  el.textContent = state.contest === "running"
    ? "در حال اجرا"
    : state.contest === "ended" ? "پایان‌یافته" : "متوقف";

  el.style.color = state.contest === "running"
    ? "var(--green, #39e69b)"
    : state.contest === "ended" ? "#80b5de" : "#e4bd70";

  updateAgentStatus();
}

$("#beginContest")?.addEventListener("click", async () => {
  const button = $("#beginContest");
  if (button.disabled) return;
  setBusy(button, true);

  try {
    if (!isDemo()) await api("adminControl", { status: "running" });
    state.contest = "running";
    renderContest();
    toast("فرمان شروع مسابقه صادر شد.");
  } catch (error) {
    toast(error.message);
  } finally {
    setBusy(button, false);
  }
});

$("#endContest")?.addEventListener("click", async () => {
  if (!confirm("مسابقه پایان یابد و نتایج منتشر شود؟")) return;

  const button = $("#endContest");
  setBusy(button, true);

  try {
    if (!isDemo()) await api("adminControl", { status: "ended" });
    state.contest = "ended";
    renderContest();
    toast("مسابقه پایان یافت.");
  } catch (error) {
    toast(error.message);
  } finally {
    setBusy(button, false);
  }
});

// تولید کد
$("#generateCode")?.addEventListener("click", () => {
  const random = Math.random().toString(36).slice(2, 7).toUpperCase();
  $("#newStudentCode").value = "FBI-" + random;
});

// ثبت دانش‌آموز
$("#addStudentForm")?.addEventListener("submit", async event => {
  event.preventDefault();
  if (state.busy) return;

  const student = {
    name: $("#newStudentName").value.trim(),
    code: $("#newStudentCode").value.trim().toUpperCase(),
    status: "active"
  };

  if (!student.name || !student.code) {
    return toast("نام و کد دانش‌آموز را وارد کنید.");
  }

  state.busy = true;
  const button = event.submitter || $("#addStudentForm button[type='submit']");
  setBusy(button, true);

  try {
    if (isDemo()) {
      state.students.push(student);
      localStorage.setItem("fbiStudents", JSON.stringify(state.students));
    } else {
      await api("adminAddStudent", student);
      await refreshAdmin();
    }

    renderRoster();
    event.target.reset();
    toast("دانش‌آموز با موفقیت ثبت شد.");
  } catch (error) {
    toast(error.message);
  } finally {
    state.busy = false;
    setBusy(button, false);
  }
});

function renderRoster() {
  const count = $("#agentCount");
  const body = $("#rosterBody");
  if (count) count.textContent = state.students.length + " مأمور";
  if (!body) return;

  body.innerHTML = state.students.length
    ? state.students.map(student => `
      <tr>
        <td>${escapeHtml(student.name)}</td>
        <td dir="ltr">${escapeHtml(student.code)}</td>
        <td>${escapeHtml(student.status || "active")}</td>
        <td>${student.submitted ? "تحویل‌شده" : "—"}</td>
        <td>${escapeHtml(student.score ?? "—")}</td>
      </tr>
    `).join("")
    : `<tr><td colspan="5">هنوز دانش‌آموزی ثبت نشده است.</td></tr>`;
}

async function refreshAdmin() {
  const data = await api("adminDashboard");
  state.students = data.students || [];
  state.contest = data.contestStatus || "paused";
}

// شروع مأموریت
$("#startMission")?.addEventListener("click", () => {
  if (state.contest !== "running") return toast("مسابقه هنوز شروع نشده است.");

  if (!Array.isArray(demoQuestions) || demoQuestions.length !== 40) {
    return toast("بانک سؤال باید شامل دقیقاً ۴۰ سؤال باشد.");
  }

  state.questions = demoQuestions;
  state.index = 0;
  state.answers = {};
  state.seconds = 5400;
  state.submitting = false;

  renderQuestion();
  show("examView");
  startTimer();
});

// تایمر
function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return (h ? String(h).padStart(2, "0") + ":" : "") +
    String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

function updateTimerDisplay() {
  if ($("#timer")) $("#timer").textContent = formatTime(Math.max(0, state.seconds));
}

function stopTimer() {
  if (state.timer) clearInterval(state.timer);
  state.timer = null;
}

function startTimer() {
  stopTimer();
  updateTimerDisplay();

  state.timer = setInterval(() => {
    if (state.submitting) return;
    state.seconds--;
    updateTimerDisplay();

    if (state.seconds <= 0) {
      stopTimer();
      submitMission();
    }
  }, 1000);
}

// نمایش سؤال
function renderQuestion() {
  const question = state.questions[state.index];
  if (!question) return toast("سؤال موردنظر پیدا نشد.");

  const number = state.index + 1;

  $("#questionType").textContent = question.type === "PRACTICAL"
    ? "PRACTICAL CHALLENGE / عملیات عملی"
    : "KNOWLEDGE CHECK / " + question.type;

  $("#questionNumber").textContent =
    `QUESTION ${String(number).padStart(2, "0")} / 40`;

  $("#questionText").textContent = question.q || "";
  $("#questionBody").innerHTML = "";

  if (question.type === "PRACTICAL") {
    const saved = state.answers[number - 1];
    const starter = String(question.starter || "").replace(/\\n/g, "\n");

    $("#questionBody").innerHTML = `
      <div class="practical-task">
        <p class="muted">${escapeHtml(question.task || "")}</p>
      </div>
      <textarea class="code-editor" id="codeAnswer"
        spellcheck="false" placeholder="کد خود را اینجا بنویسید..."></textarea>
      <iframe class="code-preview" id="preview"
        sandbox="allow-forms" title="پیش‌نمایش کد"></iframe>
    `;

    const editor = $("#codeAnswer");
    editor.value = saved !== undefined ? saved : starter;

    const updatePreview = () => {
      state.answers[number - 1] = editor.value;
      const preview = $("#preview");
      if (!preview) return;

      preview.srcdoc = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
*{box-sizing:border-box}
body{font-family:Arial,sans-serif;padding:16px;color:#172033;background:#fff}
img{max-width:100%;height:auto}
</style>
</head>
<body>${editor.value}</body>
</html>`;
      updateProgress();
      renderQuestionDots();
    };

    editor.addEventListener("input", updatePreview);
    updatePreview();
  } else {
    const options = Array.isArray(question.opts) ? question.opts : [];

    $("#questionBody").innerHTML = `
      <div class="option-list">
        ${options.map((option, index) => `
          <label class="option ${
            state.answers[number - 1] === index ? "selected" : ""
          }">
            <input type="radio" name="answer" value="${index}"
              ${state.answers[number - 1] === index ? "checked" : ""}>
            <span>${escapeHtml(option)}</span>
          </label>
        `).join("")}
      </div>
    `;
  }

  $("#prevQuestion").disabled = state.index === 0;
  $("#nextQuestion").disabled = false;
  $("#nextQuestion").textContent = number === 40
    ? "ثبت نهایی مأموریت"
    : "سؤال بعدی ←";

  renderQuestionDots();
  updateProgress();
}

// ذخیره پاسخ عملی
function savePractical() {
  const editor = $("#codeAnswer");
  if (editor) state.answers[state.index] = editor.value;
}

// انتخاب گزینه‌ها با یک listener مشترک
$("#questionBody")?.addEventListener("change", event => {
  const input = event.target.closest('input[name="answer"]');
  if (!input) return;

  state.answers[state.index] = Number(input.value);

  $("#questionBody").querySelectorAll(".option").forEach(label => {
    const radio = label.querySelector('input[type="radio"]');
    label.classList.toggle("selected", !!radio?.checked);
  });

  renderQuestionDots();
  updateProgress();
});

// شماره سؤال‌ها با event delegation
$("#questionDots")?.addEventListener("click", event => {
  const button = event.target.closest(".qdot");
  if (!button || state.submitting) return;

  savePractical();
  const nextIndex = Number(button.dataset.i);
  if (!Number.isInteger(nextIndex) || nextIndex < 0 || nextIndex >= 40) return;

  state.index = nextIndex;
  renderQuestion();
});

function renderQuestionDots() {
  const container = $("#questionDots");
  if (!container) return;

  container.innerHTML = state.questions.map((question, index) => `
    <button class="qdot ${
      index === state.index ? "current" :
      state.answers[index] !== undefined ? "done" : ""
    }" data-i="${index}" type="button">
      ${String(index + 1).padStart(2, "0")}
    </button>
  `).join("");
}

function updateProgress() {
  const answered = Object.keys(state.answers).length;
  const percent = Math.round(answered / 40 * 100);

  if ($("#progressLabel")) $("#progressLabel").textContent = `سؤال ${state.index + 1} از ۴۰`;
  if ($("#progressPercent")) $("#progressPercent").textContent = percent + "٪ تکمیل";
  if ($("#progressBar")) $("#progressBar").style.width = percent + "%";
}

$("#prevQuestion")?.addEventListener("click", () => {
  if (state.submitting) return;
  savePractical();
  if (state.index > 0) {
    state.index--;
    renderQuestion();
  }
});

$("#nextQuestion")?.addEventListener("click", () => {
  if (state.submitting) return;
  savePractical();

  if (state.index < 39) {
    state.index++;
    renderQuestion();
  } else {
    submitMission();
  }
});

// تحویل پاسخ‌ها
async function submitMission() {
  if (state.submitting || !state.agent) return;

  state.submitting = true;
  stopTimer();
  savePractical();

  const button = $("#nextQuestion");
  setBusy(button, true, "در حال ارسال...");

  try {
    const payload = {
      code: state.agent.code,
      answers: state.answers
    };

    if (isDemo()) {
      localStorage.setItem("fbiSubmission_" + state.agent.code, JSON.stringify({
        answers: state.answers,
        submitted: true,
        score: "در انتظار ارزیابی"
      }));
    } else {
      await api("studentSubmit", payload);
    }

    show("waitingView");
    toast("پاسخ‌ها با موفقیت ارسال شدند.");
  } catch (error) {
    state.submitting = false;
    setBusy(button, false, "ثبت نهایی مأموریت");
    toast("ارسال انجام نشد: " + error.message);
  }
}
