// ============================================================================
// PENGURUSAN SESI TANPA LOCALSTORAGE (URL QUERY + WINDOW.NAME + MEMORI)
// ============================================================================
function getRoleSession(fallbackRole) {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlRole = params.get("role");
    const urlName = params.get("name");
    if (urlRole) {
      const s = {
        name: decodeURIComponent(urlName || urlRole),
        role: urlRole
      };
      window.__jqSession = s;
      try { window.name = "JQ_SESSION:" + JSON.stringify(s); } catch (e) {}
      return s;
    }
    if (window.__jqSession) return window.__jqSession;
    if (window.name && window.name.startsWith("JQ_SESSION:")) {
      const parsed = JSON.parse(window.name.replace("JQ_SESSION:", ""));
      window.__jqSession = parsed;
      return parsed;
    }
  } catch (e) {}
  return { name: fallbackRole.charAt(0).toUpperCase() + fallbackRole.slice(1), role: fallbackRole };
}

function logoutToIndex() {
  window.__jqSession = null;
  try { window.name = ""; } catch (e) {}
  window.location.href = "../index.html";
}

(function initStudentHouse() {
  const session = getRoleSession("student");
  let xp = 240;

  const greeting = document.getElementById("studentGreeting");
  if (greeting) greeting.textContent = `Welcome, ${session.name}! (Student House)`;

  const userInput = document.getElementById("profUsername");
  if (userInput) userInput.value = session.name;

  const lbUser = document.getElementById("lbCurrentUser");
  if (lbUser) lbUser.textContent = session.name;

  // Tab switching
  document.querySelectorAll("#studentNav [data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#studentNav [data-tab]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const tab = btn.dataset.tab;
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      document.getElementById(`tab-${tab}`)?.classList.add("active");
    });
  });

  // AI Assistant (jika elemen lama masih ada)
  document.getElementById("askAiBtn")?.addEventListener("click", () => {
    const q = (document.getElementById("aiPrompt")?.value || "").trim();
    const reply = document.getElementById("aiReply");
    if (!reply) return;
    if (/class/i.test(q)) reply.textContent = "A class in Java is a blueprint for creating objects.";
    else if (/loop/i.test(q)) reply.textContent = "Java supports for, while, and do-while loops.";
    else reply.textContent = `AI Assistant (${q || "Java"}): Remember Java is case-sensitive and ends statements with ';'.`;
  });

  // Notes by topic
  const notesMap = {
    t1: "public class Main {\n  public static void main(String[] args) {\n    System.out.println(\"Hello Java\");\n  }\n}",
    t2: "int age = 20;\ndouble gpa = 3.85;\nString course = \"Java\";",
    t3: "if (score >= 50) {\n  System.out.println(\"Pass\");\n} else {\n  System.out.println(\"Retry\");\n}",
    t4: "for (int i = 1; i <= 5; i++) {\n  System.out.println(i);\n}",
    t5: "int[] nums = {10, 20, 30};\nSystem.out.println(nums[0]);"
  };
  const noteSelect = document.getElementById("noteTopicSelect");
  const noteViewer = document.getElementById("noteViewer");
  if (noteSelect && noteViewer) {
    noteViewer.textContent = notesMap[noteSelect.value];
    noteSelect.addEventListener("change", () => {
      noteViewer.textContent = notesMap[noteSelect.value];
    });
  }

  // Class coding practice (AI Code Detector -> /api/check-code)
  document.getElementById("runPracticeBtn")?.addEventListener("click", async () => {
    const code = (document.getElementById("practiceCodeInput")?.value || "").trim();
    const topic = document.getElementById("practiceTopicSelect")?.value || "Java";
    const out = document.getElementById("practiceOutput");
    if (!out) return;

    if (!code) {
      out.textContent = "Sila taip kod Java dahulu sebelum semak.";
      return;
    }

    out.innerHTML = "🤖 <i>AI sedang menyemak kod anda...</i>";

    try {
      const res = await fetch("/api/check-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, code })
      });
      const data = await res.json();
      if (!res.ok) {
        out.textContent = data.error || "Ralat menyemak kod.";
      } else {
        out.innerHTML = (data.result || "").replace(/\n/g, "<br>");
      }
    } catch (err) {
      out.textContent = "Tidak dapat menyambung ke server. Pastikan npm start sedang berjalan.";
    }
  });

  // Ask AI inside Class Coding Practice tab (Coding Help -> /api/chat)
  document.getElementById("askPracticeAiBtn")?.addEventListener("click", async () => {
    const q = (document.getElementById("practiceAiQuestion")?.value || "").trim();
    const topic = document.getElementById("practiceTopicSelect")?.value || "Java";
    const code = (document.getElementById("practiceCodeInput")?.value || "").trim();
    const reply = document.getElementById("practiceAiReply");
    if (!reply) return;

    if (!q) {
      reply.textContent = "Sila taip soalan dahulu.";
      return;
    }

    reply.innerHTML = "🤖 <i>AI sedang menjawab...</i>";

    const fullPrompt = code
      ? `Topik latihan: ${topic}\nKod semasa pelajar:\n\`\`\`java\n${code}\n\`\`\`\nSoalan pelajar: ${q}`
      : `Topik latihan: ${topic}\nSoalan pelajar: ${q}`;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: fullPrompt })
      });
      const data = await res.json();
      if (!res.ok) {
        reply.textContent = data.error || "Ralat pelayan AI.";
      } else {
        reply.innerHTML = (data.reply || "").replace(/\n/g, "<br>");
      }
    } catch (err) {
      reply.textContent = "Tidak dapat menyambung ke server. Pastikan npm start sedang berjalan.";
    }
  });

  // Quiz topics 1-5
  let activeQuizTopic = "Topic 1";
  const quizPrompts = {
    "Topic 1": "Which keyword defines a class in Java?",
    "Topic 2": "Which type stores whole numbers in Java?",
    "Topic 3": "Which statement handles multiple conditions cleanly?",
    "Topic 4": "Which loop runs a known number of times?",
    "Topic 5": "How do you access the first item of array arr?"
  };
  document.querySelectorAll("[data-quiz-topic]").forEach((b) => {
    b.addEventListener("click", () => {
      activeQuizTopic = b.dataset.quizTopic;
      const p = document.getElementById("quizTopicPrompt");
      if (p) p.innerHTML = `<b>${activeQuizTopic}:</b> ${quizPrompts[activeQuizTopic]}`;
    });
  });
  document.getElementById("answerQuizBtn")?.addEventListener("click", () => {
    xp += 20;
    document.getElementById("stXp").textContent = `${xp} XP`;
    document.getElementById("lbCurrentXp").textContent = `${xp} XP`;
    document.getElementById("quizResultMsg").textContent = `Submitted ${activeQuizTopic}! +20 XP added.`;
  });

  // Games 1 & 2
  document.getElementById("playGame1Btn")?.addEventListener("click", () => {
    xp += 15;
    document.getElementById("stXp").textContent = `${xp} XP`;
    document.getElementById("lbCurrentXp").textContent = `${xp} XP`;
    document.getElementById("game1Msg").textContent = "Game 1 (Basic) cleared! +15 XP.";
  });
  document.getElementById("playGame2Btn")?.addEventListener("click", () => {
    xp += 25;
    document.getElementById("stXp").textContent = `${xp} XP`;
    document.getElementById("lbCurrentXp").textContent = `${xp} XP`;
    document.getElementById("game2Msg").textContent = "Game 2 (Coding) cleared! +25 XP.";
  });

  // Settings
  document.getElementById("saveSettingBtn")?.addEventListener("click", () => {
    const u = document.getElementById("profUsername")?.value.trim() || session.name;
    const t = document.getElementById("profTheme")?.value || "Dark Quest";
    greeting.textContent = `Welcome, ${u}! (Student House)`;
    if (lbUser) lbUser.textContent = u;
    document.getElementById("settingSavedMsg").textContent = `Saved profile (${u}) and personalization (${t}).`;
  });

  // Share social
  document.getElementById("shareSocialBtn")?.addEventListener("click", () => {
    document.getElementById("shareSocialMsg").textContent = `Shared ${session.name}'s JavaQuest ranking (${xp} XP) to social feed!`;
  });

  document.getElementById("logoutBtn")?.addEventListener("click", logoutToIndex);
})();

// ============================================================================
// FLOATING AI ASSISTANT (SAMBUNGAN KE BACKEND /api/chat)
// ============================================================================
(function initFloatingAI() {
  const toggleBtn = document.getElementById("floatingAiToggle");
  const panel = document.getElementById("floatingAiPanel");
  const closeBtn = document.getElementById("floatingAiClose");
  const form = document.getElementById("floatingAiForm");
  const input = document.getElementById("floatingAiInput");
  const messages = document.getElementById("floatingAiMessages");

  if (!toggleBtn || !panel || !form || !input || !messages) return;

  function addMessage(text, sender) {
    const div = document.createElement("div");
    div.className = `ai-msg ${sender}`;
    if (sender === "user") {
      div.textContent = text;
    } else {
      div.innerHTML = text;
    }
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  async function askGeminiServer(text) {
    const loadingDiv = addMessage("Sedang menaip...", "bot");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      });
      const data = await res.json();
      if (!res.ok) {
        loadingDiv.textContent = data.error || "Ralat pelayan AI.";
      } else {
        loadingDiv.innerHTML = (data.reply || "").replace(/\n/g, "<br>");
      }
    } catch (err) {
      loadingDiv.innerHTML =
        "Tidak dapat menyambung ke server. Pastikan <code>npm start</code> sedang berjalan.";
    }
    messages.scrollTop = messages.scrollHeight;
  }

  toggleBtn.addEventListener("click", () => {
    const isOpen = panel.classList.toggle("open");
    panel.setAttribute("aria-hidden", String(!isOpen));
    if (isOpen) input.focus();
  });

  closeBtn?.addEventListener("click", () => {
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    addMessage(text, "user");
    input.value = "";
    await askGeminiServer(text);
  });

  panel.querySelectorAll(".floating-ai-quick button").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const q = btn.dataset.q;
      addMessage(q, "user");
      await askGeminiServer(q);
    });
  });
})();