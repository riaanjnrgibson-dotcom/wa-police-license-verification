const { Pool } = require('pg');
const pdf = require('pdf-parse');
const fs = require('fs').promises;
const path = require('path');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'wa_police_licenses',
  user: process.env.USER,
});

async function parsePdfFile(filePath, licenseType) {
  console.log(`\nParsing ${licenseType}...`);
  
  try {
    const dataBuffer = await fs.readFile(filePath);
    const pdfData = await pdf(dataBuffer);
    const text = pdfData.text;
    
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    const licenses = [];
    
    if (licenseType === 'Organisation') {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.length > 3 && !line.match(/^(Page|Total|Organisation|Name|License)/i)) {
          if (line.match(/^[A-Z0-9\s&\-'.()]+$/i) && line.length > 5) {
            licenses.push({
              fullName: line,
              licenseType: 'Organisation',
              organizationName: line,
              sourcePdf: path.basename(filePath)
            });
          }
        }
      }
    } else {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.match(/^[A-Z][a-z]+(\s+[A-Z][a-z]+)+$/)) {
          const nameParts = line.split(/\s+/);
          if (nameParts.length >= 2 && nameParts.length <= 5) {
            licenses.push({
              fullName: line,
              licenseType,
              sourcePdf: path.basename(filePath)
            });
          }
        }
      }
    }
    
    const uniqueLicenses = Array.from(
      new Map(licenses.map(lic => [lic.fullName.toLowerCase(), lic])).values()
    );
    
    console.log(`  Found ${uniqueLicenses.length} unique licenses`);
    return uniqueLicenses;
    
  } catch (error) {
    console.error(`  Error parsing ${filePath}:`, error.message);
    return [];
  }
}

async function main() {
  console.log('=== Importing Real WA Police License Data ===\n');
  
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    console.log('Clearing demo data...');
    await client.query('DELETE FROM licenses');
    
    const pdfMappings = [
      { file: 'security_officer.pdf', type: 'Security Officer' },
      { file: 'crowd_controller.pdf', type: 'Crowd Controller' },
      { file: 'security_agent.pdf', type: 'Security Agent' },
      { file: 'organisations.pdf', type: 'Organisation' },
      { file: 'security_installer.pdf', type: 'Security Installer' },
      { file: 'investigator.pdf', type: 'Investigator' }
    ];
    
    let totalAdded = 0;
    const pdfDirectory = path.join(__dirname, '../data/pdfs');
    
    for (const mapping of pdfMappings) {
      const filePath = path.join(pdfDirectory, mapping.file);
      
      try {
        await fs.access(filePath);
        const licenses = await parsePdfFile(filePath, mapping.type);
        
        for (const license of licenses) {
          try {
            await client.query(
              `INSERT INTO licenses 
               (full_name, license_type, organization_name, source_pdf, is_active)
               VALUES ($1, $2, $3, $4, true)
               ON CONFLICT DO NOTHING`,
              [
                license.fullName,
                license.licenseType,
                license.organizationName || null,
                license.sourcePdf
              ]
            );
            totalAdded++;
          } catch (error) {
            console.error(`    Failed to insert: ${license.fullName}`);
          }
        }
      } catch (error) {
        console.log(`  Skipping ${mapping.file} - file not found`);
      }
    }
    
    await client.query(
      `UPDATE system_settings 
       SET value = CURRENT_TIMESTAMP::text 
       WHERE key = 'last_data_update'`
    );
    
    await client.query('COMMIT');
    
    console.log(`\n✅ Successfully imported ${totalAdded} real license records!`);
    
    const stats = await client.query(`
      SELECT license_type, COUNT(*) as count 
      FROM licenses 
      GROUP BY license_type 
      ORDER BY count DESC
    `);
    
    console.log('\nLicense breakdown:');
    stats.rows.forEach(row => {
      console.log(`  ${row.license_type}: ${row.count}`);
    });
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error during import:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
