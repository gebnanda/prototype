# Running OTW on Linux

Two ways. Pick one.

- **Docker** (easiest): one command starts the database, PHP, React and phpMyAdmin. Nothing else to install.
- **XAMPP**: what the course uses. More manual steps.

---

## Option A, Docker

### What Docker is, in one paragraph
Docker runs programs in "containers", small isolated Linux boxes that already have the right software inside. `docker-compose.yml` lists 4 containers: `db` (MariaDB), `web` (Apache + PHP, serves `api/`), `frontend` (Node, runs Vite), `phpmyadmin`. Your project folder is shared into them, so when you edit a file, the change shows up immediately.

### 1. Check Docker works
```bash
docker --version
docker compose version
docker ps
```
If `docker ps` says *permission denied*, run this once, then log out and back in:
```bash
sudo usermod -aG docker $USER
```

### 2. Start everything
```bash
cd ~/Desktop/pweb/fp/prototype
docker compose up -d
```
The first start downloads images and runs `npm install`, so it takes a minute or two.

| Open | What |
|---|---|
| http://localhost:5173 | The app (React) |
| http://localhost:8080/otw/api/v1/locations | The API directly |
| http://localhost:8081 | phpMyAdmin (database `otw`) |

### 3. Everyday commands
| What | Command |
|---|---|
| See if containers are running | `docker compose ps` |
| See logs (errors) | `docker compose logs -f web` (or `frontend`, `db`) |
| Stop everything | `docker compose down` |
| Start again | `docker compose up -d` |
| Reset demo data | `docker compose exec -T db mariadb -uroot otw < database/seed.sql` |
| Rebuild the DB from zero (deletes all data) | `docker compose down -v` then `docker compose up -d` |
| Open the DB console | `docker compose exec db mariadb -uroot otw` |

Note: `database/schema.sql` and `seed.sql` are imported automatically **only the first time** the database is created. After that, use the reset command above, or `down -v`.

---

## Option B, XAMPP on Linux

### 1. Install XAMPP
1. Download the Linux installer from https://www.apachefriends.org (a `.run` file).
2. Install it:
   ```bash
   cd ~/Downloads
   chmod +x xampp-linux-*-installer.run
   sudo ./xampp-linux-*-installer.run
   ```
   It installs to `/opt/lampp`.
3. Start and stop it:
   ```bash
   sudo /opt/lampp/lampp start
   sudo /opt/lampp/lampp stop
   ```
   If Apache won't start because port 80 is in use, stop the other server first (e.g. `sudo systemctl stop apache2`). If you are running the Docker version, run `docker compose down` first.

### 2. Put the project in htdocs
The folder must be called `otw`. Instead of copying, make a link, so you keep editing in your own folder:
```bash
sudo ln -s ~/Desktop/pweb/fp/prototype /opt/lampp/htdocs/otw
```
Apache must be able to read your home folder and write to `uploads/`:
```bash
chmod o+x ~ ~/Desktop ~/Desktop/pweb ~/Desktop/pweb/fp
chmod 777 ~/Desktop/pweb/fp/prototype/uploads
```
XAMPP's Apache must also allow `.htaccess` and symlinks. Usually it already does. If `/otw/api/v1/locations` returns 404, check `/opt/lampp/etc/httpd.conf` for `AllowOverride All` and `Options FollowSymLinks` in the `htdocs` block.

### 3. Create the database
1. Open http://localhost/phpmyadmin
2. Create a database named `otw`
3. Select it, go to **Import**, import `database/schema.sql`, then `database/seed.sql`

### 4. Set `.env`
In `.env` change `DB_HOST=db` to `DB_HOST=localhost`. XAMPP's root user has no password, so `DB_PASS=` stays empty.

Test: http://localhost/otw/api/v1/locations should show the city list.

### 5. Run React
Install Node 24 with nvm (one time):
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# close and reopen the terminal
nvm install 24
```
Then:
```bash
cd ~/Desktop/pweb/fp/prototype/frontend
npm install
npm run dev
```
Open http://localhost:5173. Vite forwards `/api` and `/uploads` to `http://localhost/otw`.

If `npm install` complains about permissions, Docker probably created `node_modules` earlier as a different user. Delete it and try again: `rm -rf node_modules`.

---

## Demo path (about 2 minutes)
1. Open the app, click **Cari Jadwal** (Surabaya to Malang, today). Change **Jumlah Penumpang**, and the total updates immediately (F4, F5, F6).
2. **Masuk** as pelanggan (the form is pre-filled), then **Pesan**, fill in names, and click **Pesan Sekarang** (F1, F7).
3. The e-ticket shows the booking code (F8). Go to **Riwayat** and click **Batalkan** (F9).
4. Log out, log in as admin. On **Kota**, add or delete a city (F2). On **Jadwal**, add a schedule with a photo (F3). Click **Penumpang** on a row (F10).
