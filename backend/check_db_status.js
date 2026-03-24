const mysql = require('mysql2/promise');
async function check() {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      multipleStatements: true
    });
    const [rows] = await conn.query('SHOW DATABASES LIKE "school_management"');
    if (rows.length > 0) {
      await conn.query('USE school_management');
      const [tables] = await conn.query('SHOW TABLES');
      console.log(JSON.stringify({ exists: true, tables: tables.length, tableList: tables }));
    } else {
      console.log(JSON.stringify({ exists: false }));
    }
  } catch (e) {
    console.log(JSON.stringify({ error: e.message }));
  } finally {
    if (conn) await conn.end();
  }
}
check();
