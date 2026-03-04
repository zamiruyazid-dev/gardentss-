const mysql = require('mysql2/promise');

async function fixDatabaseTables() {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '', // Add your MySQL password here if needed
      database: 'school_management'
    });

    console.log('Connected to database...');

    // Create student_assignments table
    const createStudentAssignments = `
      CREATE TABLE IF NOT EXISTS student_assignments (
        id INT PRIMARY KEY AUTO_INCREMENT,
        assignment_id INT NOT NULL,
        student_id INT NOT NULL,
        status ENUM('pending', 'submitted', 'graded') DEFAULT 'pending',
        submitted_at TIMESTAMP NULL,
        grade DECIMAL(5,2) NULL,
        feedback TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_assignment_student (assignment_id, student_id),
        INDEX idx_status (status)
      )
    `;

    // Create assignments table
    const createAssignments = `
      CREATE TABLE IF NOT EXISTS assignments (
        id INT PRIMARY KEY AUTO_INCREMENT,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        due_date DATE NOT NULL,
        created_by INT NOT NULL,
        trade_code VARCHAR(10),
        level_number VARCHAR(10),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_due_date (due_date),
        INDEX idx_trade_level (trade_code, level_number)
      )
    `;

    // Execute queries
    await connection.execute(createStudentAssignments);
    console.log('✅ student_assignments table created/verified');

    await connection.execute(createAssignments);
    console.log('✅ assignments table created/verified');

    console.log('🎉 Database tables fixed successfully!');

  } catch (error) {
    console.error('❌ Error fixing database tables:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 Make sure MySQL server is running');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('💡 Check MySQL username/password in the script');
    }
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

fixDatabaseTables();