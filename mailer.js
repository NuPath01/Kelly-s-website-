// mailer.js: sends Kelly an email when someone fills in the contact form.
//
// Our server doesn't deliver email itself. It logs in to a real mail service
// (such as Gmail) and asks it to send the email, just like a mail app does.
// The language mail servers speak is called SMTP.

const nodemailer = require("nodemailer"); // the library that speaks SMTP for us

// These settings come from the .env file (server.js loads it before this file).
const { MAIL_HOST, MAIL_PORT, MAIL_USER, MAIL_PASSWORD, MAIL_TO } = process.env;

// Email is only on when every setting it needs is filled in.
// Without them the website still works and still saves messages.
const emailIsOn = Boolean(MAIL_HOST && MAIL_USER && MAIL_PASSWORD && MAIL_TO);

const port = Number(MAIL_PORT) || 465;

// The "transporter" is our connection to the mail service.
const transporter = nodemailer.createTransport({
  host: MAIL_HOST,
  port: port,
  secure: port === 465, // port 465 is encrypted from the very start...
  requireTLS: port !== 465, // ...other ports, like 587, must switch to encryption before we log in
  auth: { user: MAIL_USER, pass: MAIL_PASSWORD },
});

async function sendNewMessageEmail({ name, email, message }) {
  await transporter.sendMail({
    from: { name: "Kelly's Website", address: MAIL_USER }, // the account we log in with
    to: MAIL_TO, // who gets the email
    replyTo: { name: name, address: email }, // pressing "Reply" writes to the visitor
    subject: `New website message from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}\n`,
  });
}

// Lets server.js use these with require("./mailer").
module.exports = { emailIsOn, sendNewMessageEmail };
