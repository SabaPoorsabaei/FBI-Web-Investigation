
const $ = selector => document.querySelector(selector);

const views = [
  "loginView",
  "agentView",
  "examView",
  "waitingView",
  "resultView",
  "adminView"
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
  submitting: false
};

// بانک سؤال‌ها از فایل questions-public.js دریافت می‌شود.
const demoQuestions = window.FBI_PUBLIC_QUESTION_BANK || [];


// ========================================
// GENERAL FUNCTIONS
// ========================================

function show(id) {
  views.forEach(view => {
    const element = $("#" + view);
    if (element) element.classList.toggle("hidden", view !== id);
  });

  window.scrollTo(0, 0);
}

function toast(message) {
  const element = $("#toast");
  if (!element) return;

  element.textContent = message;
  element.classList.add("show");

  setTimeout(() => element.classList.remove("show"), 2800);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function api(action, data = {}) {
  const url = window.FBI_CONFIG?.API_URL || "";

  if (!url || url.includes("PASTE_")) {
    return Promise.reject(
      new Error("اتصال Google Apps Script تنظیم نشده است.")
    );
  }

  const token = sessionStorage.getItem("fbi_session_token") || "";

  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify({
      action,
      ...data,
      token
    })
  })
  .then(response => {
    if (!response.ok) {
      throw new Error("خطا در دریافت پاسخ از سرور.");
    }
    return response.json();
  })
  .then(result => {
    if (!result.ok) {
      throw new Error(result.error || "خطا در ارتباط با سرور.");
    }

    return result.data;
  });
}

function isDemo() {
  return window.FBI_CONFIG?.DEMO_MODE !== false;
}


// ========================================
// CLOCK
// ========================================

function clock() {
  const element = $("#clock");
  if (!element) return;

  element.textContent = new Date().toLocaleTimeString("en-GB", {
    hour12: false
  });
}

setInterval(clock, 1000);
clock();


// ========================================
// STUDENT LOGIN
// ========================================

$("#loginForm").addEventListener("submit", async event => {
  event.preventDefault();

  const code = $("#agentCode").value.trim().toUpperCase();

  if (!code) {
    toast("کد دسترسی را وارد کنید.");
    return;
  }

  try {
    let agent;

    if (isDemo()) {
      agent = {
        name: "مأمور آزمایشی",
        code
      };
    } else {
      agent = await api("studentLogin", { code });

      if (agent.token) {
        sessionStorage.setItem(
          "fbi_session_token",
          agent.token
        );
      }

      const status = await api("studentStatus");

      state.contest = status.contestStatus || "paused";
    }

    state.agent = agent;

    $("#agentName").textContent = agent.name;
    $("#agentId").textContent = agent.code;

    $("#agentStatus").textContent =
      state.contest === "running"
        ? "عملیات فعال"
        : "در انتظار";

    $("#startMission").disabled =
      state.contest !== "running";

    $("#missionHint").textContent =
      state.contest === "running"
        ? "فرمان شروع صادر شده است."
        : "شروع مأموریت پس از اعلام فرماندهی فعال می‌شود.";

    show("agentView");

  } catch (error) {
    toast(error.message);
  }
});


// ========================================
// ADMIN MODAL
// ========================================

$("#adminAccess").onclick = () => {
  $("#adminModal").classList.remove("hidden");
};

$("#closeAdminModal").onclick = () => {
  $("#adminModal").classList.add("hidden");
};


// ========================================
// ADMIN LOGIN
// ========================================

$("#adminLoginForm").addEventListener("submit", async event => {
  event.preventDefault();

  const pin = $("#adminPassword").value;

  try {
    if (isDemo()) {
      if (pin !== "FBI2026") {
        throw new Error("رمز آزمایشی نادرست است.");
      }

      state.admin = true;

      state.students = JSON.parse(
        localStorage.getItem("fbiStudents") || "[]"
      );

    } else {
      const auth = await api("adminLogin", { pin });

      if (auth.token) {
        sessionStorage.setItem(
          "fbi_session_token",
          auth.token
        );
      }

      state.admin = true;

      await refreshAdmin();
    }

    $("#adminModal").classList.add("hidden");
    $("#adminPassword").value = "";

    renderRoster();
    renderContest();

    show("adminView");

  } catch (error) {
    toast(error.message);
  }
});


// ========================================
// LOGOUT
// ========================================

$("#logoutAgent").onclick = () => {
  state.agent = null;
  sessionStorage.removeItem("fbi_session_token");
  show("loginView");
};

$("#logoutAdmin").onclick = () => {
  state.admin = false;
  sessionStorage.removeItem("fbi_session_token");
  show("loginView");
};


// ========================================
// CONTEST CONTROL
// ========================================

$("#beginContest").onclick = async () => {
  try {
    if (!isDemo()) {
      await api("adminControl", {
        status: "running"
      });
    }

    state.contest = "running";

    renderContest();

    $("#agentStatus").textContent = "عملیات فعال";
    $("#startMission").disabled = false;

    $("#missionHint").textContent =
      "فرمان شروع صادر شده است. آماده اعزام باشید.";

    toast("فرمان شروع مسابقه صادر شد.");

  } catch (error) {
    toast(error.message);
  }
};


$("#endContest").onclick = async () => {
  if (!confirm("مسابقه پایان یابد و نتایج منتشر شود؟")) {
    return;
  }

  try {
    if (!isDemo()) {
      await api("adminControl", {
        status: "ended"
      });
    }

    state.contest = "ended";

    renderContest();

    toast("مسابقه پایان یافت.");

  } catch (error) {
    toast(error.message);
  }
};


function renderContest() {
  const element = $("#contestStatus");
  if (!element) return;

  element.textContent =
    state.contest === "running"
      ? "در حال اجرا"
      : state.contest === "ended"
        ? "پایان‌یافته"
        : "متوقف";

  element.style.color =
    state.contest === "running"
      ? "var(--green)"
      : state.contest === "ended"
        ? "#80b5de"
        : "#d4ae67";
}


// ========================================
// STUDENT CODE GENERATOR
// ========================================

$("#generateCode").onclick = () => {
  const random = Math.random()
    .toString(36)
    .slice(2, 7)
    .toUpperCase();

  $("#newStudentCode").value = "FBI-" + random;
};


// ========================================
// ADD STUDENT
// ========================================

$("#addStudentForm").addEventListener("submit", async event => {
  event.preventDefault();

  const student = {
    name: $("#newStudentName").value.trim(),
    code: $("#newStudentCode").value.trim().toUpperCase(),
    status: "active"
  };

  if (!student.name || !student.code) {
    toast("نام و کد دانش‌آموز را وارد کنید.");
    return;
  }

  try {
    if (isDemo()) {
      state.students.push(student);

      localStorage.setItem(
        "fbiStudents",
        JSON.stringify(state.students)
      );

    } else {
      await api("adminAddStudent", student);

      await refreshAdmin();
    }

    renderRoster();

    event.target.reset();

    toast("دانش‌آموز با موفقیت ثبت شد.");

  } catch (error) {
    toast(error.message);
  }
});


// ========================================
// STUDENT ROSTER
// ========================================

function renderRoster() {
  $("#agentCount").textContent =
    state.students.length + " مأمور";

  $("#rosterBody").innerHTML =
    state.students.length
      ? state.students.map(student => `
          <tr>
            <td>${escapeHtml(student.name)}</td>
            <td dir="ltr">${escapeHtml(student.code)}</td>
            <td>${escapeHtml(student.status || "active")}</td>
            <td>${student.submitted ? "تحویل‌شده" : "—"}</td>
            <td>${student.score ?? "—"}</td>
          </tr>
        `).join("")
      : `
          <tr>
            <td colspan="5">
              هنوز دانش‌آموزی ثبت نشده است.
            </td>
          </tr>
        `;
}


// ========================================
// ADMIN DASHBOARD
// ========================================

async function refreshAdmin() {
  const data = await api("adminDashboard");

  state.students = data.students || [];
  state.contest = data.contestStatus || "paused";
}


// ========================================
// START MISSION
// ========================================

$("#startMission").onclick = () => {
  if (state.contest !== "running") {
    return;
  }

  if (!Array.isArray(demoQuestions) || demoQuestions.length !== 40) {
    toast("بانک سؤال باید شامل دقیقاً ۴۰ سؤال باشد.");
    return;
  }

  state.questions = demoQuestions;
  state.index = 0;
  state.answers = {};
  state.seconds = 5400;
  state.submitting = false;

  renderQuestion();

  show("examView");

  clearInterval(state.timer);

  updateTimerDisplay();

  state.timer = setInterval(() => {
    state.seconds--;

    updateTimerDisplay();

    if (state.seconds <= 0) {
      submitMission();
    }
  }, 1000);
};


// ========================================
// TIMER
// ========================================

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = seconds % 60;

  return (
    (hours ? String(hours).padStart(2, "0") + ":" : "") +
    String(minutes).padStart(2, "0") +
    ":" +
    String(remaining).padStart(2, "0")
  );
}

function updateTimerDisplay() {
  $("#timer").textContent = formatTime(
    Math.max(0, state.seconds)
  );
}


// ========================================
// QUESTION RENDERER
// ========================================

function renderQuestion() {
  const question = state.questions[state.index];

  if (!question) {
    toast("سؤال موردنظر پیدا نشد.");
    return;
  }

  const number = state.index + 1;

  $("#questionType").textContent =
    question.type === "PRACTICAL"
      ? "PRACTICAL CHALLENGE / عملیات عملی"
      : "KNOWLEDGE CHECK / " + question.type;

  $("#questionNumber").textContent =
    `QUESTION ${String(number).padStart(2, "0")} / 40`;

  $("#questionText").textContent = question.q;

  $("#questionBody").innerHTML = "";

  if (question.type === "PRACTICAL") {
    const savedAnswer = state.answers[number - 1];

    const starter = String(question.starter || "")
      .replace(/\\n/g, "\n");

    $("#questionBody").innerHTML = `
      <div class="practical-task">
        <p class="muted">
          ${escapeHtml(question.task || "")}
        </p>
      </div>

      <textarea
        class="code-editor"
        id="codeAnswer"
        spellcheck="false"
        placeholder="کد خود را اینجا بنویسید..."
      >${escapeHtml(
        savedAnswer !== undefined ? savedAnswer : starter
      )}</textarea>

      <iframe
        class="code-preview"
        id="preview"
        sandbox="allow-forms"
        title="پیش‌نمایش کد"
      ></iframe>
    `;

    const editor = $("#codeAnswer");

    const updatePreview = () => {
      const preview = $("#preview");

      preview.srcdoc = `
        <!DOCTYPE html>
        <html lang="fa" dir="rtl">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 16px;
              color: #172033;
              background: #fff;
            }
            * {
              box-sizing: border-box;
            }
            img {
              max-width: 100%;
              height: auto;
            }
          </style>
        </head>
        <body>
          ${editor.value}
        </body>
        </html>
      `;
    };

    editor.addEventListener("input", updatePreview);

    updatePreview();

  } else {
    $("#questionBody").innerHTML = `
      <div class="option-list">
        ${question.opts.map((option, index) => `
          <label class="option ${
            state.answers[number - 1] === index ? "selected" : ""
          }">
            <input
              type="radio"
              name="answer"
              value="${index}"
              ${
                state.answers[number - 1] === index
                  ? "checked"
                  : ""
              }
            >
            <span>${escapeHtml(option)}</span>
          </label>
        `).join("")}
      </div>
    `;

    document
      .querySelectorAll('input[name="answer"]')
      .forEach(input => {
        input.addEventListener("change", () => {
          state.answers[number - 1] = Number(input.value);

          renderQuestionDots();
          updateProgress();
        });
      });
  }

  $("#prevQuestion").disabled = state.index === 0;

  $("#nextQuestion").textContent =
    number === 40
      ? "ثبت نهایی مأموریت"
      : "سؤال بعدی ←";

  renderQuestionDots();
  updateProgress();
}


// ========================================
// SAVE PRACTICAL ANSWER
// ========================================

function savePractical() {
  const editor = $("#codeAnswer");

  if (editor) {
    state.answers[state.index] = editor.value;
  }
}


// ========================================
// QUESTION NAVIGATION
// ========================================

function renderQuestionDots() {
  $("#questionDots").innerHTML =
    state.questions.map((question, index) => `
      <button
        class="qdot ${
          index === state.index
            ? "current"
            : state.answers[index] !== undefined
              ? "done"
              : ""
        }"
        data-i="${index}"
        type="button"
      >
        ${String(index + 1).padStart(2, "0")}
      </button>
    `).join("");

  document.querySelectorAll(".qdot").forEach(button => {
    button.onclick = () => {
      savePractical();

      state.index = Number(button.dataset.i);

      renderQuestion();
    };
  });
}


function updateProgress() {
  const answered = Object.keys(state.answers).length;

  const percent = Math.round(
    answered / 40 * 100
  );

  $("#progressLabel").textContent =
    `بخش ${state.index + 1} از ۴۰`;

  $("#progressPercent").textContent =
    percent + "٪ تکمیل";

  $("#progressBar").style.width =
    percent + "%";
}


$("#prevQuestion").onclick = () => {
  savePractical();

  if (state.index > 0) {
    state.index--;
    renderQuestion();
  }
};


$("#nextQuestion").onclick = () => {
  savePractical();

  if (state.index < 39) {
    state.index++;
    renderQuestion();
  } else {
    submitMission();
  }
};


// ========================================
// SUBMIT MISSION
// ========================================

async function submitMission() {
  if (state.submitting) return;

  state.submitting = true;

  clearInterval(state.timer);

  savePractical();

  const submitButton = $("#nextQuestion");

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "در حال ارسال...";
  }

  try {
    const payload = {
      code: state.agent.code,
      answers: state.answers
    };

    if (!isDemo()) {
      await api("studentSubmit", payload);

    } else {
      localStorage.setItem(
        "fbiSubmission_" + state.agent.code,
        JSON.stringify({
          answers: state.answers,
          submitted: true,
          score: "در انتظار ارزیابی"
        })
      );
    }

    show("waitingView");

    toast("پاسخ‌ها با موفقیت ارسال شدند.");

  } catch (error) {
    state.submitting = false;

    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "ثبت نهایی مأموریت";
    }

    toast(error.message);
  }
}
