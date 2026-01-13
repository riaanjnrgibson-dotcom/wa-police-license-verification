# WA Police License Verification - Setup Guide

## Prerequisites Installation

### 1. Install Node.js (Required)

**Option A: Using Homebrew (Recommended for Mac)**
```bash
# Install Homebrew if not already installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js (includes npm)
brew install node

# Verify installation
node --version  # Should show v18.x or higher
npm --version   # Should show v9.x or higher
```

**Option B: Direct Download**
- Visit https://nodejs.org/
- Download the LTS version (18.x or higher)
- Run the installer
- Restart your terminal

### 2. Install PostgreSQL (Required)

**Option A: Using Homebrew**
```bash
# Install PostgreSQL
brew install postgresql@14

# Start PostgreSQL service
brew services start postgresql@14

# Verify installation
psql --version
```

**Option B: Postgres.app (Easiest for Mac)**
- Download from https://postgresapp.com/
- Drag to Applications folder
- Open and click "Initialize"

**Option C: Direct Download**
- Visit https://www.postgresql.org/download/
- Download installer for your OS
- Follow installation wizard

## Project Setup

### Step 1: Install Dependencies

```bash
cd "/Users/gibsongibson/CascadeProjects/compliance-checker-app/WA Police"
npm install
```

This will install all required packages (~5 minutes first time).

### Step 2: Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your database credentials
nano .env
```

Update these values in `.env`:
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/wa_police_licenses
DB_HOST=localhost
DB_PORT=5432
DB_NAME=wa_police_licenses
DB_USER=postgres
DB_PASSWORD=YOUR_PASSWORD_HERE

NODE_ENV=development
PORT=3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

JWT_SECRET=change_this_to_random_string_in_production
```

### Step 3: Create Database

```bash
# Create the database
createdb wa_police_licenses

# Or if you need to use psql:
psql postgres
CREATE DATABASE wa_police_licenses;
\q
```

### Step 4: Run Database Migration

```bash
npm run db:migrate
```

This creates all necessary tables and indexes.

### Step 5: Prepare PDF Data Directory

```bash
# Create directory for PDF files
mkdir -p data/pdfs
```

### Step 6: Download WA Police PDFs (Manual Step)

You need to manually download the PDF files from WA Police website:

**Visit:** https://www.police.wa.gov.au/Your-Safety/Security-and-Related-Activities/Security-Licensing

**Download these files and save to `data/pdfs/`:**
1. `security_officer.pdf` - Security Officer licenses
2. `crowd_controller.pdf` - Crowd Controller licenses
3. `security_monitoring_officer.pdf` - Security Monitoring Officer licenses
4. `organisations.pdf` - Organisation licenses
5. `security_consultant.pdf` - Security Consultant licenses
6. `security_installer.pdf` - Security Installer licenses
7. `security_agent.pdf` - Security Agent licenses
8. `investigator.pdf` - Investigator licenses
9. `security_bodyguard.pdf` - Security Bodyguard licenses
10. `crowd_control_agent.pdf` - Crowd Control Agent licenses
11. `inquiry_agent.pdf` - Inquiry Agent licenses

**Note:** The exact filenames on the website may differ. Rename them to match the names above.

### Step 7: Parse PDFs and Populate Database

```bash
npm run parse-pdfs
```

This will:
- Parse all PDF files
- Extract license holder information
- Insert data into the database
- Show progress and statistics

Expected output:
```
Starting PDF parsing process...
Parsing PDFs from: /path/to/data/pdfs
Parsing completed in 2500ms
Total licenses found: 15420
✅ Successfully added 15420 licenses to database
```

### Step 8: Start Development Server

```bash
npm run dev
```

The application will be available at: **http://localhost:3000**

## Verification Checklist

- [ ] Node.js installed (v18+)
- [ ] PostgreSQL installed and running
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file configured
- [ ] Database created
- [ ] Database schema migrated
- [ ] PDF files downloaded to `data/pdfs/`
- [ ] PDFs parsed and data loaded
- [ ] Development server running
- [ ] Application accessible at http://localhost:3000

## Troubleshooting

### "command not found: npm"
- Node.js is not installed or not in PATH
- Install Node.js using instructions above
- Restart terminal after installation

### "ECONNREFUSED" or database connection errors
- PostgreSQL is not running
- Start PostgreSQL: `brew services start postgresql@14`
- Or start Postgres.app

### "relation does not exist" errors
- Database schema not created
- Run: `npm run db:migrate`

### "Cannot find PDF files"
- PDFs not downloaded or in wrong location
- Ensure PDFs are in `data/pdfs/` directory
- Check filenames match expected names

### Port 3000 already in use
- Another application is using port 3000
- Change PORT in `.env` to 3001 or another port
- Or stop the other application

### PDF parsing fails
- PDF format may have changed
- Check PDF files are valid and not corrupted
- Review error messages for specific issues

## Next Steps After Setup

### 1. Test the Application
- Search for a license holder name
- Filter by license type
- Verify results display correctly

### 2. Set Up Automated Updates
```bash
# Test manual update
npm run update-data

# Set up daily cron job (runs at 2 AM)
crontab -e
# Add this line:
0 2 * * * cd /path/to/project && npm run update-data >> logs/update.log 2>&1
```

### 3. Production Deployment

See `DEPLOYMENT.md` for:
- Vercel deployment
- AWS/Azure deployment
- Environment configuration
- SSL/HTTPS setup
- Domain configuration

## Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review error messages carefully
3. Ensure all prerequisites are installed
4. Verify database connection settings

## Quick Start Commands Reference

```bash
# Install dependencies
npm install

# Create database
createdb wa_police_licenses

# Run migrations
npm run db:migrate

# Parse PDFs
npm run parse-pdfs

# Start dev server
npm run dev

# Update data
npm run update-data

# Build for production
npm run build

# Start production server
npm start
```

## File Structure Overview

```
WA Police/
├── src/
│   ├── app/              # Next.js pages and API routes
│   ├── components/       # React components
│   └── lib/              # Database and utilities
├── scripts/              # Automation scripts
├── data/pdfs/           # PDF files (you create this)
├── package.json         # Dependencies
├── .env                 # Your config (you create this)
└── README.md            # Documentation
```

## Estimated Setup Time

- Prerequisites installation: 15-30 minutes
- Project setup: 5-10 minutes
- PDF download: 5-10 minutes
- First data load: 2-5 minutes
- **Total: 30-60 minutes**

---

**Ready to begin?** Start with Step 1: Install Node.js
