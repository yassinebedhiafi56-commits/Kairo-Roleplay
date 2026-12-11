const express = require("express");
const session = require("express-session");
const crypto = require("crypto");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const REDIRECT_URI = process.env.DISCORD_REDIRECT_URI;
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI || !SESSION_SECRET) {
  console.error("Missing required .env settings. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

app.set("trust proxy", 1);
app.use(session({
  name: "kairo.sid",
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 7 * 24 * 60 * 60 * 1000 }
}));
app.use(express.static(path.join(__dirname, "public")));

function base64url(buffer) {
  return buffer.toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

app.get("/auth/discord", (req, res) => {
  const state = base64url(crypto.randomBytes(24));
  const verifier = base64url(crypto.randomBytes(48));
  const challenge = base64url(crypto.createHash("sha256").update(verifier).digest());
  req.session.oauthState = state;
  req.session.codeVerifier = verifier;

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: "code",
    redirect_uri: REDIRECT_URI,
    scope: "identify",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256"
  });
  res.redirect("https://discord.com/oauth2/authorize?" + params.toString());
});

app.get("/auth/discord/callback", async (req, res) => {
  try {
    if (!req.query.code || !req.query.state || req.query.state !== req.session.oauthState || !req.session.codeVerifier) {
      return res.status(400).send("Discord sign-in failed: invalid or expired state. Return to KAIRO and try again.");
    }

    const body = new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: "authorization_code",
      code: String(req.query.code),
      redirect_uri: REDIRECT_URI,
      code_verifier: req.session.codeVerifier
    });

    const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body
    });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error("Discord token exchange failed:", tokenData);
      return res.status(502).send("Discord could not complete sign-in. Please try again.");
    }

    const userResponse = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const user = await userResponse.json();
    if (!userResponse.ok) return res.status(502).send("Could not read your Discord profile.");

    req.session.discordUser = { id: user.id, username: user.global_name || user.username, avatar: user.avatar || null };
    delete req.session.oauthState;
    delete req.session.codeVerifier;
    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.status(500).send("A server error occurred during Discord sign-in.");
  }
});

app.get("/api/me", (req, res) => {
  res.json({ user: req.session.discordUser || null });
});

app.post("/auth/logout", (req, res) => {
  req.session.destroy(() => res.status(204).end());
});

app.listen(PORT, () => console.log(`KAIRO ROLEPLAY running on port ${PORT}`));
