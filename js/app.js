// ============================================================================
// PORTAL & LOGIN UTAMA JAVAQUEST (MENGHALAKAN KE RUMAH STUDENT / LECTURER / ADMIN)
// ============================================================================
const app = document.getElementById("app");
const toastBox = document.getElementById("toast");

// Tetapan akaun ADMIN tunggal (hanya seorang admin dibenarkan login)
const SINGLE_ADMIN_ACCOUNT = {
  username: "admin",
  password: "admin123",
  displayName: "System Admin",
  role: "admin"
};

function loadSession() {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlRole = params.get("role");
    const urlName = params.get("name");
    if (urlRole) {
      const s = { name: decodeURIComponent(urlName || urlRole), role: urlRole };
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
  return null;
}

function saveSession(userObj) {
  window.__jqSession = userObj;
  try { window.name = userObj ? "JQ_SESSION:" + JSON.stringify(userObj) : ""; } catch (e) {}
}

function getHouseUrl(userObj) {
  const role = userObj.role;
  const name = encodeURIComponent(userObj.name || role);
  if (role === "admin") return `admin/home.html?role=admin&name=${name}`;
  if (role === "lecturer") return `lecturer/home.html?role=lecturer&name=${name}`;
  return `student/home.html?role=student&name=${name}`;
}

function notify(msg) {
  if (!toastBox) return;
  toastBox.textContent = msg;
  toastBox.classList.add("show");
  setTimeout(() => toastBox.classList.remove("show"), 2600);
}

function updateHeader() {
  const actions = document.getElementById("topActions");
  const session = loadSession();
  if (!actions) return;
  if (session && session.role) {
    actions.innerHTML = `<a class="btn btn-ghost" href="${getHouseUrl(session)}">My House (${session.role})</a><button type="button" class="btn btn-primary" id="hdrLogout">Log out</button>`;
    document.getElementById("hdrLogout").onclick = () => {
      saveSession(null);
      window.location.href = "index.html";
    };
  } else {
    actions.innerHTML = `<a class="btn btn-ghost" href="login.html">Login</a><a class="btn btn-primary" href="register.html">Register</a>`;
  }
}

function homeView() {
  const session = loadSession();
  const target = session ? getHouseUrl(session) : "login.html";
  return `<div class="container">
    <section class="hero">
      <div>
        <div class="eyebrow">JAVAQUEST MULTI-ROLE SITEMAP</div>
        <h1>MASTER JAVA.<br><span class="gradient-text">SEPARATE HOUSES FOR EACH ROLE.</span></h1>
        <p class="lead">Student, Lecturer, and Admin each have their own dedicated house and pages based on your sitemap.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="${target}">${session ? "Go to My House →" : "Go to Login →"}</a>
          <a class="btn btn-ghost" href="register.html">Register</a>
        </div>
      </div>
      <div class="hero-art">
        <div class="float-tag tag-one">👩‍🎓 STUDENT</div>
        <div class="float-tag tag-two">👨‍🏫 LECTURER</div>
        <div class="float-tag tag-three">🛡️ ADMIN</div>
        <div class="orb">⚔️</div>
      </div>
    </section>
  </div>`;
}

function handleAuthSubmit(form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const mode = form.dataset.mode || "login";
    const rawName = String(fd.get("name") || "").trim();
    const fullName = String(fd.get("fullname") || "").trim();
    const password = String(fd.get("password") || "");
    const role = String(fd.get("role") || "student");

    // Sekatan: hanya seorang admin tunggal dibenarkan login
    if (role === "admin") {
      if (mode === "register") {
        notify("Admin account cannot be registered.");
        return;
      }
      if (
        rawName.toLowerCase() !== SINGLE_ADMIN_ACCOUNT.username ||
        password !== SINGLE_ADMIN_ACCOUNT.password
      ) {
        notify("Access denied: only the designated admin (admin / admin123) can log in.");
        return;
      }
    }

    const displayName =
      role === "admin"
        ? SINGLE_ADMIN_ACCOUNT.displayName
        : (fullName || rawName || "User");

    const userObj = {
      name: displayName,
      role: role
    };

    saveSession(userObj);
    notify(mode === "register" ? `Registered! Entering ${userObj.role} house...` : `Entering ${userObj.role} house...`);
    window.location.href = getHouseUrl(userObj);
  });
}

// Jalankan paparan utama jika berada di index.html
updateHeader();
if (app) {
  app.innerHTML = homeView();
}

// Sambungkan borang auth jika berada di login.html atau register.html
const authForm = document.getElementById("authForm");
if (authForm) {
  handleAuthSubmit(authForm);
}
