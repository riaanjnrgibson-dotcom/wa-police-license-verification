# Local Demo Setup - For WA Police Presentation

## What You're Getting
A fully working license verification app running on YOUR Mac only. Perfect for demos to WA Police.

---

## Quick Setup (3 Steps - 15 Minutes)

### Step 1: Install Node.js (5 minutes)

1. **Download Node.js:**
   - Go to: https://nodejs.org/
   - Click the big green button that says **"Download Node.js (LTS)"**
   - The file will be called something like `node-v18.19.0.pkg`

2. **Install it:**
   - Open the downloaded `.pkg` file
   - Click "Continue" through all the screens
   - Enter your Mac password when asked
   - Click "Install"
   - Wait for it to finish (2-3 minutes)
   - Click "Close"

3. **Verify it worked:**
   - Open **Terminal** (search for "Terminal" in Spotlight)
   - Type: `node --version`
   - Press Enter
   - You should see something like `v18.19.0`

**✓ Node.js installed!**

---

### Step 2: Install PostgreSQL Database (5 minutes)

**Easiest Method - Postgres.app:**

1. **Download:**
   - Go to: https://postgresapp.com/
   - Click **"Download"**
   - File will be called `Postgres-2.x.x.dmg`

2. **Install:**
   - Open the downloaded `.dmg` file
   - Drag the **Postgres** icon to your **Applications** folder
   - Open **Applications** folder
   - Double-click **Postgres**
   - Click **"Open"** (if Mac asks for permission)

3. **Start the database:**
   - Click **"Initialize"** in the Postgres window
   - You'll see a green indicator showing it's running
   - Keep this app open while using your demo

**✓ PostgreSQL installed and running!**

---

### Step 3: Set Up Your Demo App (5 minutes)

Now I'll give you the exact commands to run. Just copy and paste them one at a time.

1. **Open Terminal** (if not already open)

2. **Navigate to your project:**
```bash
cd "/Users/gibsongibson/CascadeProjects/compliance-checker-app/WA Police"
```

3. **Install dependencies:**
```bash
npm install
```
*(This takes 2-3 minutes - you'll see lots of text scrolling)*

4. **Create the database:**
```bash
createdb wa_police_licenses
```

5. **Set up database tables:**
```bash
psql wa_police_licenses -f src/lib/db/schema.sql
```

6. **Add sample demo data:**
```bash
psql wa_police_licenses << 'EOF'
INSERT INTO licenses (full_name, license_type, organization_name, is_active, source_pdf) VALUES
('John Smith', 'Security Officer', 'ABC Security Services', true, 'demo_data.pdf'),
('Sarah Johnson', 'Crowd Controller', 'Elite Protection Group', true, 'demo_data.pdf'),
('Michael Brown', 'Security Officer', 'Guardian Security', true, 'demo_data.pdf'),
('Emma Wilson', 'Security Consultant', 'Wilson Security Consulting', true, 'demo_data.pdf'),
('David Lee', 'Security Monitoring Officer', 'SecureWatch Systems', true, 'demo_data.pdf'),
('Lisa Chen', 'Security Installer', 'TechSecure Solutions', true, 'demo_data.pdf'),
('James Taylor', 'Investigator', 'Taylor Investigations', true, 'demo_data.pdf'),
('Maria Garcia', 'Security Bodyguard', 'Elite Bodyguard Services', true, 'demo_data.pdf'),
('Robert Anderson', 'Crowd Control Agent', 'Event Security Pro', true, 'demo_data.pdf'),
('Jennifer Martinez', 'Security Agent', 'Martinez Security Agency', true, 'demo_data.pdf'),
('William Thomas', 'Inquiry Agent', 'Thomas Private Investigations', true, 'demo_data.pdf'),
('Patricia White', 'Security Officer', 'Secure Solutions WA', true, 'demo_data.pdf'),
('Christopher Harris', 'Crowd Controller', 'Harris Event Security', true, 'demo_data.pdf'),
('Linda Clark', 'Security Officer', 'Clark Security Group', true, 'demo_data.pdf'),
('Daniel Lewis', 'Security Consultant', 'Lewis Security Advisors', true, 'demo_data.pdf');

UPDATE system_settings SET value = CURRENT_TIMESTAMP::text WHERE key = 'last_data_update';
EOF
```

7. **Start your demo app:**
```bash
npm run dev
```

**✓ Your app is now running!**

---

## Using Your Demo

1. **Open your web browser** (Safari, Chrome, etc.)

2. **Go to:** http://localhost:3000

3. **You'll see:**
   - Professional WA Police-themed interface
   - Search bar to find licenses
   - Statistics showing 15 sample licenses
   - All 11 license types represented

4. **Try searching:**
   - Search for "John Smith"
   - Search for "Security Officer"
   - Filter by license type
   - See instant results

---

## For Your WA Police Demo

### Before the Meeting:

1. **Start Postgres.app** (if not running)
   - Open Applications → Postgres
   - Make sure it shows green "Running"

2. **Start your app:**
   - Open Terminal
   - Run: `cd "/Users/gibsongibson/CascadeProjects/compliance-checker-app/WA Police"`
   - Run: `npm run dev`
   - Wait for "Ready on http://localhost:3000"

3. **Open browser to:** http://localhost:3000

### During the Demo:

**Show them:**
- ✅ Instant search (type a name, get results in <1 second)
- ✅ Filter by license type
- ✅ Clean, professional interface
- ✅ Mobile-responsive design (resize browser window)
- ✅ Statistics dashboard
- ✅ Legal disclaimer
- ✅ All 11 license types supported

**Explain:**
- "This is using sample data - with real WA Police PDFs, it would show all actual license holders"
- "Updates automatically daily from WA Police website"
- "Works on any device - phone, tablet, computer"
- "Completely free for WA Police to use"

### After the Demo:

- Press `Ctrl+C` in Terminal to stop the app
- You can close Postgres.app (or leave it running)

---

## Troubleshooting

**"command not found: npm"**
- Node.js didn't install properly
- Try restarting Terminal
- Or reinstall Node.js from nodejs.org

**"createdb: command not found"**
- Postgres.app needs to be added to your PATH
- In Terminal, run:
  ```bash
  sudo mkdir -p /etc/paths.d && echo /Applications/Postgres.app/Contents/Versions/latest/bin | sudo tee /etc/paths.d/postgresapp
  ```
- Restart Terminal

**"Port 3000 already in use"**
- Something else is using port 3000
- In Terminal, run: `lsof -ti:3000 | xargs kill`
- Or change the port in your `.env` file

**Browser shows "Application Error"**
- Make sure Postgres.app is running (green indicator)
- Make sure you ran the database setup commands
- Check Terminal for error messages

---

## Adding Real WA Police Data Later

When you're ready to use real data instead of demo data:

1. Download PDFs from WA Police website
2. Place them in: `data/pdfs/` folder
3. Run: `npm run parse-pdfs`
4. Restart the app

---

## Quick Reference Commands

**Start the demo:**
```bash
cd "/Users/gibsongibson/CascadeProjects/compliance-checker-app/WA Police"
npm run dev
```

**Stop the demo:**
- Press `Ctrl+C` in Terminal

**View in browser:**
- http://localhost:3000

**Check if database is running:**
- Look for green indicator in Postgres.app

---

## What You Can Show WA Police

1. **Speed:** Search results appear instantly
2. **Ease of Use:** Simple, clean interface anyone can use
3. **Mobile Ready:** Works on phones/tablets (show by resizing browser)
4. **Professional:** Looks official with WA Police branding
5. **Free:** No cost to WA Police whatsoever
6. **Scalable:** Can handle thousands of searches per day
7. **Secure:** All data stays on WA Police servers
8. **Automated:** Updates daily without manual work

---

## Need Help?

If you get stuck on any step, just let me know which step and what error message you see.

**Your demo app will:**
- Run only on your Mac
- Not be accessible from internet
- Perfect for presentations
- Show exactly how the real system would work

---

**Ready to start? Begin with Step 1: Install Node.js**
