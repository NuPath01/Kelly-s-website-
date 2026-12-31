# Setting up email for new messages

When someone sends a message through the contact form, the website saves it in the database and then emails Kelly.
Do these steps on the **ThinkPad**. Send the emails to yourself first, and switch to Kelly's address once it works.

> **Never paste a password into a chat, or into a file that goes to GitHub.** It belongs only in your `.env` file.

These steps use Gmail. For another mail service, use its "SMTP" host, port and login instead, and skip Step 1.

## Step 1: Create a Gmail app password

An app password is a 16-letter password that lets one program use your Gmail account. You can delete it at any time without changing your real password.

1. The Google account needs **2-Step Verification** turned on. You'll find it at https://myaccount.google.com/security.
2. Go to https://myaccount.google.com/apppasswords.
3. Name it `Kelly website` and create it. Keep the page open until Step 3.

If Google says app passwords aren't available, it may be a work or school account, or one that uses only security keys or Advanced Protection.

## Step 2: Get the code

If the site is running, stop it with `Ctrl+C`. Then:

```bash
cd ~/Kelly-s-website-
git pull
npm install
```

`npm install` downloads Nodemailer, the library that sends the email.

## Step 3: Add the email settings to `.env`

```bash
nano .env
```

Add these lines at the bottom, with your own values:

```
MAIL_HOST=smtp.gmail.com
MAIL_PORT=465
MAIL_USER=the-gmail-account-that-sends@gmail.com
MAIL_PASSWORD=yoursixteenletters
MAIL_TO=your-own-address@example.com
```

Type the app password without spaces. Save with `Ctrl+O`, `Enter`, then exit with `Ctrl+X`.

## Step 4: Test it

```bash
npm start
```

Look for the line `Email is on`. Then send a message through the contact form. The terminal should say `Email sent to Kelly`, and the email should arrive at your `MAIL_TO` address. Check the spam folder too.

Press **Reply** on that email: it should be addressed to the visitor, not to the website.

## Step 5: Switch to Kelly

Change `MAIL_TO` in `.env` to Kelly's address, then restart the site. It reads `.env` only when it starts.

## If something goes wrong

The message is always saved in the database first, so a failed email never loses it.

| What you see | What it usually means |
| --- | --- |
| `Email is off` | One of the `MAIL_` lines is missing or empty in `.env`. |
| `Invalid login` | The app password or `MAIL_USER` is wrong. Use the app password, not your normal one. |
| It worked before, now `Invalid login` | Changing your Google password cancels app passwords. Create a new one. |
| `ECONNREFUSED` or `timeout` | The ThinkPad can't reach the mail service. Check `MAIL_HOST`, `MAIL_PORT` and the internet connection. |
