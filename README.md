# Kelly-s-website-This is the project for my wifes personal website.
This is the begining of my journey as a full stack developer. 
This project is for my wife Kelly's professional website.

## Running the site on your computer

The site has a small back end (`server.js`) that saves contact form messages in a PostgreSQL database and emails Kelly about each one.

1. Install [Node.js](https://nodejs.org) (the LTS version).
2. In this folder, run `npm install` once to download the libraries (Express, express-rate-limit, pg, dotenv, Nodemailer).
3. Set up the database once: create the database and user, then run `db/schema.sql` to create the `messages` table.
4. Copy `.env.example` to `.env` and fill in the database settings and password. `.env` is never committed to Git.
5. Run `npm start`, then open http://localhost:3000 in your browser.

Email is optional and stays off until you fill in the `MAIL_` settings. See `docs/EMAIL_SETUP.md`.

To see saved messages, connect to the database and run `SELECT * FROM messages;`.

## How the files are organized

- `public/` is the **front end**: the files the visitor's browser downloads (`index.html`, `styles.css`, `script.js`).
- `server.js` is the **back end**: it runs on the server, sends the files in `public/`, and saves contact messages to the database.
- `mailer.js` sends Kelly an email about each new message.
- `spam-protection.js` turns away spam bots. The limits are at the top of the file, and blocked messages show as "Spam check" lines in the terminal.
- `db/schema.sql` creates the database table that holds the messages.
- `.env.example` shows which settings go in your private `.env` file.
- `package.json` lists the project's libraries and the `npm start` command.
