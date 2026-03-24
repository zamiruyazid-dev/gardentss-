const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function importRealData() {
  let connection;
  try {
    console.log('🚀 Starting Real Data Import...\n');

    // Connect to MySQL
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true
    });

    console.log('✅ Connected to MySQL\n');

    // Create database
    const dbName = process.env.DB_NAME || 'school_management';
    await connection.query(`DROP DATABASE IF EXISTS ${dbName}`);
    await connection.query(`CREATE DATABASE ${dbName}`);
    await connection.query(`USE ${dbName}`);
    
    console.log(`✅ Database ${dbName} created and selected\n`);

    // Read SQL file
    const sqlPath = path.join(__dirname, '../../uploads/aaaaaaaa full exported database.sql');
    if (!fs.existsSync(sqlPath)) {
      throw new Error(`SQL file not found at: ${sqlPath}`);
    }

    console.log(`📖 Reading SQL file: ${sqlPath}\n`);
    const sql = fs.readFileSync(sqlPath, 'utf8');

    // Execute SQL
    console.log('⏳ Executing SQL (this may take a moment)...\n');
    await connection.query(sql);

    console.log('✅ Real data imported successfully!\n');

  } catch (error) {
    console.error('❌ Error during data import:', error);
  } finally {
    if (connection) {
      await connection.end();
      console.log('👋 Database connection closed.\n');
    }
  }
}

importRealData();
