// spam-protection.js: keeps spam bots from filling the database and Kelly's inbox.
//
// Bots are programs that look for forms on the internet and fill them with ads.
// No single check catches them all, so we use four simple ones:
//   1. A per-visitor limit: only a few messages an hour from one visitor.
//   2. A "honeypot": a hidden box that people never see, but many bots fill in.
//   3. A timer: people need more than a few seconds to write a message.
//   4. A link limit: spam is usually full of links.

const { rateLimit } = require("express-rate-limit"); // the library that counts requests for us

// Change these numbers to make the protection stricter or more relaxed.
const MESSAGES_PER_HOUR = 5;
const MINIMUM_SECONDS = 3;
const MAXIMUM_LINKS = 2;

// Check 1. This is middleware: it runs before our route and can stop the request.
// It counts in memory, so restarting the server sets every count back to zero.
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // one hour, in milliseconds
  limit: MESSAGES_PER_HOUR,
  skipFailedRequests: true, // a typo in the form doesn't use up one of the visitor's messages
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    console.log("Spam check: a visitor reached the hourly message limit");
    // 429 means "Too Many Requests".
    res.status(429).json({ error: "You've sent several messages already. Please try again in an hour." });
  },
});

// Check 2. The box is called "website" because that's a name bots like to fill in.
function fellForHoneypot(body) {
  return Boolean(body.website);
}

// Checks 3 and 4. Returns what to tell the visitor, or null when the message looks fine.
// A real person could trip these by accident, so the answer says how to fix it.
function findSpamProblem(body, message) {
  // script.js measures this. A bot that skips our page doesn't send it at all.
  const seconds = Number(body.secondsOnPage);
  if (!(seconds >= MINIMUM_SECONDS)) {
    return "That was very quick! Please wait a few seconds and press Send again.";
  }

  // Finds everything that starts with http://, https:// or www.
  const links = message.match(/(https?:\/\/|www\.)\S+/gi) || [];
  if (links.length > MAXIMUM_LINKS) {
    return `Please use no more than ${MAXIMUM_LINKS} links in your message.`;
  }

  return null;
}

// Lets server.js use these with require("./spam-protection").
module.exports = { contactLimiter, fellForHoneypot, findSpamProblem };
