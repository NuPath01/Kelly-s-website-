# Kelly-s-website-This is the project for my wifes personal website.
This is the begining of my journey as a full stack developer. 
This project is for my wife Kelly's professional website.

## Running the site on your computer

The site now has a small back end (`server.js`) that receives contact form messages.

1. Install [Node.js](https://nodejs.org) (the LTS version).
2. In this folder, run `npm install` once to download Express.
3. Run `npm start`, then open http://localhost:3000 in your browser.

Messages sent through the contact form are saved in `data/messages.json`.

## How the files are organized

- `public/` is the **front end**: the files the visitor's browser downloads (`index.html`, `styles.css`, `script.js`).
- `server.js` is the **back end**: it runs on the server, sends the files in `public/`, and saves contact messages.
- `package.json` lists the project's dependencies (Express) and the `npm start` command.
