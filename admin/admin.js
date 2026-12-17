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

(function initAdminHouse() {
  const session = getRoleSession("admin");
  const greeting = document.getElementById("adminGreeting");
  if (greeting) greeting.textContent = `Welcome, ${session.name} (Admin House)`;

  document.querySelectorAll("#adminNav [data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#adminNav [data-tab]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add("active");
    });
  });

  // User management
  let users = [
    { name: "Alya", role: "student" },
    { name: "Dr. Faris", role: "lecturer" }
  ];
  const usersBody = document.getElementById("adminUsersBody");
  function renderUsers() {
    if (!usersBody) return;
    usersBody.innerHTML = users.map((u, i) => `
      <tr>
        <td>${u.name}</td>
        <td><b>${u.role}</b></td>
        <td class="hero-actions">
          <button type="button" class="btn btn-ghost" data-edit-u="${i}">Edit</button>
          <button type="button" class="btn btn-ghost" data-del-u="${i}">Remove</button>
        </td>
      </tr>
    `).join("");
    usersBody.querySelectorAll("[data-edit-u]").forEach((b) => b.onclick = () => {
      const idx = Number(b.dataset.editU);
      users[idx].name = users[idx].name + " (Edited)";
      renderUsers();
    });
    usersBody.querySelectorAll("[data-del-u]").forEach((b) => b.onclick = () => {
      users.splice(Number(b.dataset.delU), 1);
      renderUsers();
    });
  }
  renderUsers();

  document.getElementById("addUserBtn")?.addEventListener("click", () => {
    const name = (document.getElementById("newUserName")?.value || "").trim();
    const role = document.getElementById("newUserRole")?.value || "student";
    if (!name) return;
    users.push({ name, role });
    document.getElementById("newUserName").value = "";
    renderUsers();
  });

  // Notes, Quiz & Video management
  let items = [
    { cat: "Notes", title: "Java Syntax & Classes" },
    { cat: "Quiz", title: "Topic 1 Quiz" },
    { cat: "Video", title: "Intro to Java Video" }
  ];
  const contentBody = document.getElementById("adminContentBody");
  function renderContent() {
    if (!contentBody) return;
    contentBody.innerHTML = items.map((it, i) => `
      <tr>
        <td><span class="pill">${it.cat}</span></td>
        <td>${it.title}</td>
        <td class="hero-actions">
          <button type="button" class="btn btn-ghost" data-edit-c="${i}">Edit</button>
          <button type="button" class="btn btn-ghost" data-del-c="${i}">Delete</button>
        </td>
      </tr>
    `).join("");
    contentBody.querySelectorAll("[data-edit-c]").forEach((b) => b.onclick = () => {
      const idx = Number(b.dataset.editC);
      items[idx].title = items[idx].title + " (Edited)";
      renderContent();
    });
    contentBody.querySelectorAll("[data-del-c]").forEach((b) => b.onclick = () => {
      items.splice(Number(b.dataset.delC), 1);
      renderContent();
    });
  }
  renderContent();

  document.getElementById("addContentBtn")?.addEventListener("click", () => {
    const cat = document.getElementById("itemCategory")?.value || "Notes";
    const title = (document.getElementById("itemTitle")?.value || "").trim();
    if (!title) return;
    items.push({ cat, title });
    document.getElementById("itemTitle").value = "";
    renderContent();
  });

  document.getElementById("logoutBtn")?.addEventListener("click", logoutToIndex);
})();
