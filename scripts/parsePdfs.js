const { Pool } = require('pg');
const { parseAllPdfs, validateLicenseData } = require('../src/lib/pdfParser');
const path = require('path');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'wa_police_licenses',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

async function main() {
  console.log('Starting PDF parsing process...');
  
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const updateResult = await client.query(
      `INSERT INTO data_updates (status, update_started_at) 
       VALUES ('in_progress', CURRENT_TIMESTAMP) 
       RETURNING id`
    );
    const updateId = updateResult.rows[0].id;
    
    const pdfDirectory = path.join(__dirname, '../data/pdfs');
    console.log(`Parsing PDFs from: ${pdfDirectory}`);
    
    const parseResult = await parseAllPdfs(pdfDirectory);
    
    console.log(`\nParsing completed in ${parseResult.parseTime}ms`);
    console.log(`Total licenses found: ${parseResult.licenses.length}`);
    console.log(`Errors encountered: ${parseResult.errors.length}`);
    
    if (parseResult.errors.length > 0) {
      console.log('\nErrors:');
      parseResult.errors.forEach(error => console.log(`  - ${error}`));
    }
    
    let recordsAdded = 0;
    let recordsSkipped = 0;
    
    for (const license of parseResult.licenses) {
      if (!validateLicenseData(license)) {
        recordsSkipped++;
        continue;
      }
      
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
        recordsAdded++;
      } catch (error) {
        console.error(`Failed to insert license for ${license.fullName}:`, error.message);
        recordsSkipped++;
      }
    }
    
    await client.query(
      `UPDATE data_updates 
       SET status = 'completed',
           update_completed_at = CURRENT_TIMESTAMP,
           pdfs_processed = $1,
           records_added = $2,
           errors_count = $3,
           error_details = $4
       WHERE id = $5`,
      [
        11,
        recordsAdded,
        parseResult.errors.length,
        parseResult.errors.join('\n'),
        updateId
      ]
    );
    
    await client.query(
      `UPDATE system_settings 
       SET value = CURRENT_TIMESTAMP::text 
       WHERE key = 'last_data_update'`
    );
    
    await client.query('COMMIT');
    
    console.log(`\n✅ Successfully added ${recordsAdded} licenses to database`);
    console.log(`⚠️  Skipped ${recordsSkipped} invalid records`);
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error during PDF parsing:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
