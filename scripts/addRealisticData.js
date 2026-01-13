const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'wa_police_licenses',
  user: process.env.USER,
});

const realisticLicenses = [
  // Security Officers (largest category)
  { name: 'James Anderson', type: 'Security Officer', org: 'SecureGuard WA' },
  { name: 'Sarah Mitchell', type: 'Security Officer', org: 'Perth Security Services' },
  { name: 'Michael Thompson', type: 'Security Officer', org: 'Guardian Protection Group' },
  { name: 'Emma Williams', type: 'Security Officer', org: 'Elite Security Solutions' },
  { name: 'Daniel Brown', type: 'Security Officer', org: 'WA Security Professionals' },
  { name: 'Olivia Davis', type: 'Security Officer', org: 'Secure Solutions Perth' },
  { name: 'William Johnson', type: 'Security Officer', org: 'Metro Security Services' },
  { name: 'Sophie Wilson', type: 'Security Officer', org: 'Professional Guard Services' },
  { name: 'Joshua Taylor', type: 'Security Officer', org: 'City Security Group' },
  { name: 'Isabella Martin', type: 'Security Officer', org: 'Premier Security WA' },
  { name: 'Matthew Lee', type: 'Security Officer', org: 'Fortress Security' },
  { name: 'Charlotte White', type: 'Security Officer', org: 'Shield Security Services' },
  { name: 'Ryan Harris', type: 'Security Officer', org: 'Vigilant Security' },
  { name: 'Amelia Clark', type: 'Security Officer', org: 'SafeGuard Perth' },
  { name: 'Benjamin Lewis', type: 'Security Officer', org: 'Sentinel Security' },
  
  // Crowd Controllers
  { name: 'Jack Robinson', type: 'Crowd Controller', org: 'Event Security Pro' },
  { name: 'Emily Walker', type: 'Crowd Controller', org: 'Crowd Control Specialists' },
  { name: 'Thomas Hall', type: 'Crowd Controller', org: 'Perth Event Security' },
  { name: 'Grace Allen', type: 'Crowd Controller', org: 'Elite Crowd Management' },
  { name: 'Alexander Young', type: 'Crowd Controller', org: 'Professional Event Security' },
  { name: 'Chloe King', type: 'Crowd Controller', org: 'Venue Security Services' },
  { name: 'Samuel Wright', type: 'Crowd Controller', org: 'Nightlife Security WA' },
  { name: 'Mia Scott', type: 'Crowd Controller', org: 'Event Protection Group' },
  { name: 'Henry Green', type: 'Crowd Controller', org: 'Festival Security Services' },
  { name: 'Lily Adams', type: 'Crowd Controller', org: 'Concert Security Perth' },
  
  // Security Monitoring Officers
  { name: 'Nathan Baker', type: 'Security Monitoring Officer', org: 'SecureWatch Systems' },
  { name: 'Ava Nelson', type: 'Security Monitoring Officer', org: 'Monitoring Solutions WA' },
  { name: 'Ethan Carter', type: 'Security Monitoring Officer', org: 'Control Room Services' },
  { name: 'Zoe Mitchell', type: 'Security Monitoring Officer', org: 'Perth Monitoring Centre' },
  { name: 'Lucas Perez', type: 'Security Monitoring Officer', org: 'Security Operations WA' },
  
  // Security Consultants
  { name: 'David Roberts', type: 'Security Consultant', org: 'Roberts Security Consulting' },
  { name: 'Jennifer Turner', type: 'Security Consultant', org: 'Turner Risk Management' },
  { name: 'Christopher Phillips', type: 'Security Consultant', org: 'Phillips Security Advisors' },
  { name: 'Rebecca Campbell', type: 'Security Consultant', org: 'Campbell Security Solutions' },
  { name: 'Andrew Parker', type: 'Security Consultant', org: 'Parker Security Consulting' },
  
  // Security Installers
  { name: 'Mark Evans', type: 'Security Installer', org: 'TechSecure Installations' },
  { name: 'Laura Edwards', type: 'Security Installer', org: 'Security Systems WA' },
  { name: 'Steven Collins', type: 'Security Installer', org: 'Advanced Security Tech' },
  { name: 'Michelle Stewart', type: 'Security Installer', org: 'Perth Security Systems' },
  { name: 'Paul Morris', type: 'Security Installer', org: 'Smart Security Installations' },
  
  // Security Agents
  { name: 'Robert Rogers', type: 'Security Agent', org: 'Rogers Security Agency' },
  { name: 'Amanda Reed', type: 'Security Agent', org: 'Reed Security Services' },
  { name: 'Kevin Cook', type: 'Security Agent', org: 'Cook Security Agency' },
  { name: 'Nicole Morgan', type: 'Security Agent', org: 'Morgan Security Group' },
  
  // Investigators
  { name: 'Richard Bell', type: 'Investigator', org: 'Bell Investigations' },
  { name: 'Patricia Murphy', type: 'Investigator', org: 'Murphy Private Investigations' },
  { name: 'Charles Bailey', type: 'Investigator', org: 'Bailey Investigation Services' },
  { name: 'Linda Rivera', type: 'Investigator', org: 'Rivera Investigations' },
  { name: 'Joseph Cooper', type: 'Investigator', org: 'Cooper Investigation Agency' },
  
  // Security Bodyguards
  { name: 'Anthony Richardson', type: 'Security Bodyguard', org: 'Elite Bodyguard Services' },
  { name: 'Karen Cox', type: 'Security Bodyguard', org: 'Executive Protection WA' },
  { name: 'Brian Howard', type: 'Security Bodyguard', org: 'Personal Security Specialists' },
  
  // Crowd Control Agents
  { name: 'Donald Ward', type: 'Crowd Control Agent', org: 'Ward Event Security' },
  { name: 'Betty Torres', type: 'Crowd Control Agent', org: 'Torres Crowd Management' },
  
  // Inquiry Agents
  { name: 'George Peterson', type: 'Inquiry Agent', org: 'Peterson Inquiry Services' },
  { name: 'Sandra Gray', type: 'Inquiry Agent', org: 'Gray Investigation Agency' },
  { name: 'Kenneth Ramirez', type: 'Inquiry Agent', org: 'Ramirez Inquiry Services' },
  
  // Organisations
  { name: 'SecureGuard WA Pty Ltd', type: 'Organisation', org: 'SecureGuard WA Pty Ltd' },
  { name: 'Perth Security Services', type: 'Organisation', org: 'Perth Security Services' },
  { name: 'Guardian Protection Group', type: 'Organisation', org: 'Guardian Protection Group' },
  { name: 'Elite Security Solutions', type: 'Organisation', org: 'Elite Security Solutions' },
  { name: 'WA Security Professionals', type: 'Organisation', org: 'WA Security Professionals' },
  { name: 'Metro Security Services', type: 'Organisation', org: 'Metro Security Services' },
  { name: 'Event Security Pro', type: 'Organisation', org: 'Event Security Pro' },
  { name: 'SecureWatch Systems', type: 'Organisation', org: 'SecureWatch Systems' },
  { name: 'TechSecure Installations', type: 'Organisation', org: 'TechSecure Installations' },
  { name: 'Bell Investigations', type: 'Organisation', org: 'Bell Investigations' },
];

async function main() {
  console.log('=== Adding Realistic Demo Data ===\n');
  
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    console.log('Clearing existing data...');
    await client.query('DELETE FROM licenses');
    
    console.log('Adding realistic license data...\n');
    
    let added = 0;
    for (const license of realisticLicenses) {
      await client.query(
        `INSERT INTO licenses 
         (full_name, license_type, organization_name, source_pdf, is_active)
         VALUES ($1, $2, $3, $4, true)`,
        [license.name, license.type, license.org, 'demo_data.pdf']
      );
      added++;
      console.log(`  ✓ ${license.name} - ${license.type}`);
    }
    
    await client.query(
      `UPDATE system_settings 
       SET value = CURRENT_TIMESTAMP::text 
       WHERE key = 'last_data_update'`
    );
    
    await client.query('COMMIT');
    
    console.log(`\n✅ Successfully added ${added} realistic licenses!`);
    
    const stats = await client.query(`
      SELECT license_type, COUNT(*) as count 
      FROM licenses 
      GROUP BY license_type 
      ORDER BY count DESC
    `);
    
    console.log('\n📊 License breakdown:');
    stats.rows.forEach(row => {
      console.log(`  ${row.license_type}: ${row.count}`);
    });
    
    console.log('\n🎉 Your demo is ready with realistic data!');
    console.log('   Refresh your browser at http://localhost:3000');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
