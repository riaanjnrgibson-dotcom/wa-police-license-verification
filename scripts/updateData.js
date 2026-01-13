const { Pool } = require('pg');
const axios = require('axios');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'wa_police_licenses',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

const PDF_URLS = {
  'security_officer.pdf': 'https://www.police.wa.gov.au/~/media/Files/Police/Your-Safety/Security-and-Related-Activities/Security-Licensing/Security-Officer.pdf',
  'crowd_controller.pdf': 'https://www.police.wa.gov.au/~/media/Files/Police/Your-Safety/Security-and-Related-Activities/Security-Licensing/Crowd-Controller.pdf',
};

async function downloadPdf(url, filepath) {
  try {
    const response = await axios({
      method: 'get',
      url: url,
      responseType: 'arraybuffer',
      timeout: 30000
    });
    
    await fs.writeFile(filepath, response.data);
    
    const hash = crypto.createHash('sha256').update(response.data).digest('hex');
    return hash;
  } catch (error) {
    console.error(`Failed to download ${url}:`, error.message);
    return null;
  }
}

async function checkForUpdates() {
  console.log('Checking for PDF updates from WA Police website...');
  
  const pdfDirectory = path.join(__dirname, '../data/pdfs');
  await fs.mkdir(pdfDirectory, { recursive: true });
  
  let updatesFound = false;
  
  for (const [filename, url] of Object.entries(PDF_URLS)) {
    const filepath = path.join(pdfDirectory, filename);
    
    let existingHash = null;
    try {
      const existingFile = await fs.readFile(filepath);
      existingHash = crypto.createHash('sha256').update(existingFile).digest('hex');
    } catch (error) {
    }
    
    console.log(`Checking ${filename}...`);
    const newHash = await downloadPdf(url, filepath);
    
    if (newHash && newHash !== existingHash) {
      console.log(`  ✅ Updated: ${filename}`);
      updatesFound = true;
    } else if (newHash) {
      console.log(`  ⏭️  No changes: ${filename}`);
    } else {
      console.log(`  ❌ Failed to download: ${filename}`);
    }
  }
  
  return updatesFound;
}

async function main() {
  console.log('=== WA Police License Data Update ===');
  console.log(`Started at: ${new Date().toISOString()}\n`);
  
  try {
    const updatesFound = await checkForUpdates();
    
    if (updatesFound) {
      console.log('\n📥 Updates detected. Running PDF parser...');
      const { execSync } = require('child_process');
      execSync('npm run parse-pdfs', { stdio: 'inherit' });
    } else {
      console.log('\n✅ No updates found. Database is up to date.');
    }
    
    console.log(`\nCompleted at: ${new Date().toISOString()}`);
    
  } catch (error) {
    console.error('❌ Error during update process:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
