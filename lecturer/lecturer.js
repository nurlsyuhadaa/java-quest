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

(function initLecturerHouse() {
  const session = getRoleSession("lecturer");
  const greeting = document.getElementById("lecturerGreeting");
  if (greeting) greeting.textContent = `Welcome, ${session.name} (Lecturer House)`;

  document.querySelectorAll("#lecturerNav [data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#lecturerNav [data-tab]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add("active");
    });
  });

  // Materials Add / Edit / Delete
  let materials = [
    { type: "Note", title: "Topic 1: Intro to Java" },
    { type: "Video", title: "Topic 2: Variables Lesson" }
  ];
  const matList = document.getElementById("matList");
  function renderMaterials() {
    if (!matList) return;
    matList.innerHTML = materials.map((m, i) => `
      <div class="card">
        <span class="pill">${m.type}</span>
        <h4>${m.title}</h4>
        <div class="hero-actions">
          <button type="button" class="btn btn-ghost" data-edit-mat="${i}">Edit</button>
          <button type="button" class="btn btn-ghost" data-del-mat="${i}">Delete</button>
        </div>
      </div>
    `).join("");
    matList.querySelectorAll("[data-edit-mat]").forEach((b) => b.onclick = () => {
      const idx = Number(b.dataset.editMat);
      materials[idx].title = materials[idx].title + " (Updated)";
      renderMaterials();
    });
    matList.querySelectorAll("[data-del-mat]").forEach((b) => b.onclick = () => {
      materials.splice(Number(b.dataset.delMat), 1);
      renderMaterials();
    });
  }
  renderMaterials();
  document.getElementById("addMatBtn")?.addEventListener("click", () => {
    const title = (document.getElementById("matTitle")?.value || "").trim();
    const type = document.getElementById("matType")?.value || "Note";
    if (!title) return;
    materials.push({ type, title });
    document.getElementById("matTitle").value = "";
    renderMaterials();
  });

  // Questions Create / Edit / Delete
  let qs = ["What is JVM in Java?"];
  const qList = document.getElementById("qList");
  function renderQs() {
    if (!qList) return;
    qList.innerHTML = qs.map((q, i) => `
      <li class="card">
        <span>${q}</span>
        <div class="hero-actions">
          <button type="button" class="btn btn-ghost" data-edit-q="${i}">Edit</button>
          <button type="button" class="btn btn-ghost" data-del-q="${i}">Delete</button>
        </div>
      </li>
    `).join("");
    qList.querySelectorAll("[data-edit-q]").forEach((b) => b.onclick = () => {
      const idx = Number(b.dataset.editQ);
      qs[idx] = qs[idx] + " [Edited]";
      renderQs();
    });
    qList.querySelectorAll("[data-del-q]").forEach((b) => b.onclick = () => {
      qs.splice(Number(b.dataset.delQ), 1);
      renderQs();
    });
  }
  renderQs();
  document.getElementById("addQBtn")?.addEventListener("click", () => {
    const val = (document.getElementById("qText")?.value || "").trim();
    if (!val) return;
    qs.push(val);
    document.getElementById("qText").value = "";
    renderQs();
  });

  // Challenges Create / Assign / Manage
  let chs = ["Challenge 1: Even or Odd"];
  const chList = document.getElementById("chList");
  function renderChs() {
    if (!chList) return;
    chList.innerHTML = chs.map((c, i) => `
      <li class="card">
        <span>${c} (Assigned)</span>
        <button type="button" class="btn btn-ghost" data-del-ch="${i}">Remove</button>
      </li>
    `).join("");
    chList.querySelectorAll("[data-del-ch]").forEach((b) => b.onclick = () => {
      chs.splice(Number(b.dataset.delCh), 1);
      renderChs();
    });
  }
  renderChs();
  document.getElementById("addChBtn")?.addEventListener("click", () => {
    const val = (document.getElementById("chTitle")?.value || "").trim();
    if (!val) return;
    chs.push(val);
    document.getElementById("chTitle").value = "";
    renderChs();
  });

  document.getElementById("saveLecPassBtn")?.addEventListener("click", () => {
    document.getElementById("lecPassMsg").textContent = "Password updated for this session.";
  });

  document.getElementById("logoutBtn")?.addEventListener("click", logoutToIndex);
})();
