# Setting up the database on db01

These steps connect the website to the PostgreSQL server on **db01** (192.168.2.150).
The website's Node server runs on the **ThinkPad** (192.168.2.179).

> **Never paste a password into a chat, an email, or a file that goes to GitHub.**
> The only places your database password belongs are the password prompt on db01 and the `.env` file on the ThinkPad.

---

## Part 1: On db01

Open a terminal on db01 (or SSH into it).

### Step 1: Check that Postgres is running and find its version

```bash
sudo systemctl status postgresql
ls /etc/postgresql
```

The first command should say **active**. Press `q` to exit it.
The second shows a number like `18`. That's your Postgres version. Wherever you see `VERSION` below, type that number instead.

### Step 2: Create a database user for the website

```bash
sudo -u postgres createuser --pwprompt kelly_app
```

`sudo -u postgres` runs the command as the `postgres` admin account. `createuser` makes a new login named `kelly_app`.
It asks you to type a password twice. Choose a strong one and write it down somewhere safe. The website will log in with this user. It has no admin powers, so a mistake in the website can't harm the rest of the server.

### Step 3: Create the database

```bash
sudo -u postgres createdb --owner=kelly_app kelly_site
```

This makes an empty database named `kelly_site` that belongs to `kelly_app`.

### Step 4: Create the messages table

Log in to the new database as `kelly_app` (it asks for the password from Step 2):

```bash
psql -h localhost -U kelly_app -d kelly_site
```

Your prompt changes to `kelly_site=>`. You're now talking to Postgres in SQL. Paste this in and press Enter:

```sql
CREATE TABLE IF NOT EXISTS messages (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(200)  NOT NULL,
  message     TEXT          NOT NULL,
  received_at TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
```

It should answer `CREATE TABLE`. Type `\dt` to list tables and see `messages`. Type `\q` to quit.
(This is the same SQL as `db/schema.sql` in the project, which explains each column.)

### Step 5: Let Postgres listen on the network

By default Postgres only accepts connections from db01 itself. Open its main settings file:

```bash
sudo nano /etc/postgresql/VERSION/main/postgresql.conf
```

Press `Ctrl+W`, type `listen_addresses`, and press Enter to find this line:

```
#listen_addresses = 'localhost'
```

Remove the `#` at the start (it turns a line off) and change it to:

```
listen_addresses = 'localhost,192.168.2.150'
```

This tells Postgres to accept connections on db01's own address on your home network. Save with `Ctrl+O`, `Enter`, then exit with `Ctrl+X`.

### Step 6: Allow only the ThinkPad to log in

`pg_hba.conf` is Postgres's guest list: who may connect, to which database, and how they must prove who they are.

```bash
sudo nano /etc/postgresql/VERSION/main/pg_hba.conf
```

Use the arrow keys to go to the very bottom and add this line:

```
host    kelly_site    kelly_app    192.168.2.179/32    scram-sha-256
```

Reading it left to right: a network connection (`host`), only to the `kelly_site` database, only as the `kelly_app` user, only from the ThinkPad's address (`/32` means exactly that one address), and only with the correct password (`scram-sha-256` is the secure way to check it).

> If you later want to connect from any computer in your house, use `192.168.2.0/24` instead of `192.168.2.179/32`. `/24` means every address from 192.168.2.0 to 192.168.2.255. Starting with just the ThinkPad is safer.

Save and exit (`Ctrl+O`, `Enter`, `Ctrl+X`).

### Step 7: Restart Postgres so it reads the new settings

```bash
sudo systemctl restart postgresql
sudo ss -ltnp | grep 5432
```

The second command should show a line with `192.168.2.150:5432`. That means Postgres is listening on the network.

### Step 8: Open the firewall (only if it's on)

```bash
sudo ufw status
```

If it says **inactive**, skip this step. If it says **active**, allow only the ThinkPad through to Postgres's port, 5432:

```bash
sudo ufw allow from 192.168.2.179 to any port 5432 proto tcp
```

---

## Part 2: On the ThinkPad

### Step 9: Get the new code

```bash
cd ~/Kelly-s-website-
git fetch origin
git checkout claude/project-thread-r3n6f8
npm install
```

This downloads the branch with the database code, then installs its libraries (Express, pg, dotenv).

### Step 10: Create your private `.env` file

```bash
cp .env.example .env
nano .env
```

Change `PGPASSWORD=put-your-password-here` to the password from Step 2. The other lines are already right for db01. Save and exit.
`.env` is listed in `.gitignore`, so Git will never upload it.

### Step 11: Start the website

```bash
npm start
```

You should see:

```
Connected to the database "kelly_site" on 192.168.2.150
Kelly's website is running at http://localhost:3000
```

Open http://localhost:3000, scroll to the contact form, and send a test message.

### Step 12: See your message in the database

On db01:

```bash
psql -h localhost -U kelly_app -d kelly_site -c "SELECT * FROM messages;"
```

Your test message is there. 🎉

---

## If something goes wrong

| What you see | What it usually means |
| --- | --- |
| `password authentication failed` | The password in `.env` doesn't match Step 2. Check for typos or extra spaces. |
| `no pg_hba.conf entry for host "192.168.2.179"` | The Step 6 line is missing or has a typo, or Postgres wasn't restarted (Step 7). |
| `connect ECONNREFUSED` or `timeout` | Postgres isn't listening on the network (Step 5 and 7), or the firewall is blocking it (Step 8). |
| `relation "messages" does not exist` | The table wasn't created. Redo Step 4. |
