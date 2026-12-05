// server.js — the BACK END of Kelly's website.
//
// The front end (everything in the "public" folder) runs in the visitor's
// browser. This file runs on a server. It does two jobs:
//   1. Sends the website's files (HTML, CSS, JS) to anyone who visits.
//   2. Receives messages from the contact form and saves them.

const express = require("express"); // Express is a popular library for building web servers in Node.js
const fs = require("fs/promises"); // "fs" lets Node read and write files on the computer
const path = require("path"); // "path" builds file paths that work on any operating system

const app = express();
const PORT = process.env.PORT || 3000; // Hosting services pick the port for us; on your computer it's 3000

// Where contact messages get saved. The "data" folder is kept out of Git
// (see .gitignore) because it holds real people's names and emails.
const DATA_DIR = path.join(__dirname, "data");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");

// --- Middleware: steps every request passes through before reaching our routes ---

// Lets us read JSON that the browser sends us (it ends up in req.body).
app.use(express.json());

// Serves everything in the "public" folder. Visiting http://localhost:3000
// sends back public/index.html, which then asks for styles.css and script.js.
app.use(express.static(path.join(__dirname, "public")));

// --- Helper functions ---

async function readMessages() {
  try {
    const text = await fs.readFile(MESSAGES_FILE, "utf8");
    return JSON.parse(text);
  } catch (error) {
    // The first time, the file doesn't exist yet, so start with an empty list.
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function saveMessage(message) {
  const messages = await readMessages();
  messages.push(message);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2));
}

// --- Routes: what the server does for each URL ---

// The contact form sends its data here with a POST request.
app.post("/api/contact", async (req, res) => {
  // Never trust data from the browser: anyone can send anything to this URL,
  // so the server checks it again even though the form has "required" fields.
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim();
  const message = String(req.body.message || "").trim();

  if (!name || !email || !message) {
    // 400 means "Bad Request": the visitor sent something we can't accept.
    return res.status(400).json({ error: "Please fill in your name, email, and message." });
  }
  if (!email.includes("@")) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (name.length > 100 || email.length > 200 || message.length > 5000) {
    return res.status(400).json({ error: "That message is too long." });
  }

  try {
    await saveMessage({ name, email, message, receivedAt: new Date().toISOString() });
    console.log(`New message from ${name}`);
    // 201 means "Created": the message was saved.
    res.status(201).json({ ok: true });
  } catch (error) {
    console.error("Could not save message:", error);
    // 500 means "Internal Server Error": something went wrong on our side.
    res.status(500).json({ error: "Sorry, something went wrong. Please try again later." });
  }
});

// Start listening for visitors.
app.listen(PORT, () => {
  console.log(`Kelly's website is running at http://localhost:${PORT}`);
});
