const loginPanel = document.getElementById("loginPanel");
const serverPanel = document.getElementById("serverPanel");
const discordBtn = document.getElementById("discordBtn");
const connectBtn = document.getElementById("connectBtn");
const logoutBtn = document.getElementById("logoutBtn");
const firstname = document.getElementById("firstname");
const statusBox = document.getElementById("status");

function showSignedIn(user) {
  loginPanel.classList.add("hidden");
  serverPanel.classList.remove("hidden");
  statusBox.textContent = `Signed in as ${user.username}. Choose your character name.`;
}
function showSignedOut() {
  serverPanel.classList.add("hidden");
  loginPanel.classList.remove("hidden");
}

async function checkSession() {
  try {
    const response = await fetch("/api/me", { credentials: "same-origin" });
    if (!response.ok) return showSignedOut();
    const data = await response.json();
    if (data.user) showSignedIn(data.user);
    else showSignedOut();
  } catch {
    showSignedOut();
    statusBox.textContent = "Open this project through its hosted HTTPS address to use Discord login.";
  }
}

discordBtn.addEventListener("click", () => {
  // OAuth is handled on the server. No client secret is stored in this file.
  window.location.href = "/auth/discord";
});

connectBtn.addEventListener("click", async () => {
  const name = firstname.value.trim();
  if (!/^[A-Za-z0-9_]{3,24}$/.test(name)) {
    statusBox.textContent = "Use 3–24 characters: English letters, numbers and underscore.";
    return;
  }
  statusBox.textContent = "Character name accepted. SA-MP connection is not enabled yet: an Android SA-MP client/server integration is still required.";
});

logoutBtn.addEventListener("click", async () => {
  await fetch("/auth/logout", { method: "POST", credentials: "same-origin" });
  showSignedOut();
  statusBox.textContent = "You have been signed out.";
});

checkSession();
