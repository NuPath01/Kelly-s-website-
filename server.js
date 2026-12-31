// server.js — the BACK END of Kelly's website.
//
// The front end (everything in the "public" folder) runs in the visitor's
// browser. This file runs on a server. It does three jobs:
//   1. Sends the website's files (HTML, CSS, JS) to anyone who visits.
//   2. Receives messages from the contact form and saves them in a
//      PostgreSQL database (on the db01 server).
//   3. Emails Kelly about each new message (the code for that is in mailer.js).

// Loads the settings in the .env file (database and email logins)
// into process.env. This must run before anything that uses those settings.
require("dotenv").config({ quiet: true });

const express = require("express"); // Express is a popular library for building web servers in Node.js
const path = require("path"); // "path" builds file paths that work on any operating system
const { Pool } = require("pg"); // "pg" is the library that lets Node talk to PostgreSQL
const { emailIsOn, sendNewMessageEmail } = require("./mailer"); // our own file, mailer.js

const app = express();
const PORT = process.env.PORT || 3000; // Hosting services pick the port for us; on your computer it's 3000

// A "pool" keeps a few connections to the database open and reuses them,
// which is faster than connecting again for every message.
// With no settings passed in, pg reads PGHOST, PGPORT, PGDATABASE, PGUSER and
// PGPASSWORD from process.env, which dotenv filled in from the .env file.
const pool = new Pool();

// --- Middleware: steps every request passes through before reaching our routes ---

// Lets us read JSON that the browser sends us (it ends up in req.body).
app.use(express.json());

// Serves everything in the "public" folder. Visiting http://localhost:3000
// sends back public/index.html, which then asks for styles.css and script.js.
app.use(express.static(path.join(__dirname, "public")));

// --- Helper functions ---

async function saveMessage({ name, email, message }) {
  // $1, $2 and $3 are placeholders. pg sends the real values separately from
  // the SQL, so a visitor can't sneak their own SQL commands into the database.
  // This attack is called "SQL injection", and placeholders are how you prevent it.
  await pool.query(
    "INSERT INTO messages (name, email, message) VALUES ($1, $2, $3)",
    [name, email, message]
  );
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
    await saveMessage({ name, email, message }); // the database fills in the date and time itself
    console.log(`New message from ${name}`);
    // 201 means "Created": the message was saved.
    res.status(201).json({ ok: true });
  } catch (error) {
    console.error("Could not save message:", error);
    // 500 means "Internal Server Error": something went wrong on our side.
    return res.status(500).json({ error: "Sorry, something went wrong. Please try again later." });
  }

  // The message is saved and the visitor has their answer, so now we email Kelly.
  // This has its own try/catch: if the email fails, the message is still safe
  // in the database, and we only write the problem in the terminal.
  if (emailIsOn) {
    try {
      await sendNewMessageEmail({ name, email, message });
      console.log("Email sent to Kelly");
    } catch (error) {
      console.error("Message saved, but the email could not be sent:", error.message);
    }
  }
});

// Check that the database can be reached, then start listening for visitors.
pool
  .query("SELECT 1")
  .then(() => {
    console.log(`Connected to the database "${process.env.PGDATABASE}" on ${process.env.PGHOST}`);
    app.listen(PORT, () => {
      console.log(`Kelly's website is running at http://localhost:${PORT}`);
      console.log(emailIsOn ? "Email is on" : "Email is off (fill in the MAIL_ settings in .env to turn it on)");
    });
  })
  .catch((error) => {
    console.error("Could not connect to the database. Check your .env file and that db01 is reachable.");
    console.error(error.message);
    process.exit(1);
  });
