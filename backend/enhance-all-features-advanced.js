const mysql = require('mysql2/promise');
require('dotenv').config();

console.log('🚀 ENHANCING ALL FEATURES TO ADVANCED LEVEL...\n');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'school_management',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function enhanceAllFeatures() {
  try {
    console.log('📊 Connecting to database...');
    const connection = await pool.getConnection();
    console.log('✅ Connected to database\n');

    // Enhancement 1: Advanced User Management
    console.log('[1/10] Enhancing User Management...');
    await connection.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS last_login DATETIME,
      ADD COLUMN IF NOT EXISTS login_count INT DEFAULT 0,
      ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE,
      ADD COLUMN IF NOT EXISTS profile_completion INT DEFAULT 0,
      ADD COLUMN IF NOT EXISTS preferences JSON,
      ADD COLUMN IF NOT EXISTS two_factor_enabled BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS two_factor_secret VARCHAR(255),
      ADD COLUMN IF NOT EXISTS last_password_change DATETIME,
      ADD COLUMN IF NOT EXISTS failed_login_attempts INT DEFAULT 0,
      ADD COLUMN IF NOT EXISTS account_locked_until DATETIME
    `);
    console.log('✅ User Management enhanced\n');

    // Enhancement 2: Advanced Student Features
    console.log('[2/10] Enhancing Student Features...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS student_achievements (
        id INT PRIMARY KEY AUTO_INCREMENT,
        student_id INT NOT NULL,
        achievement_type ENUM('academic', 'sports', 'leadership', 'community', 'arts') NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        date_achieved DATE NOT NULL,
        points INT DEFAULT 0,
        certificate_url VARCHAR(500),
        verified_by INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS student_skills (
        id INT PRIMARY KEY AUTO_INCREMENT,
        student_id INT NOT NULL,
        skill_name VARCHAR(255) NOT NULL,
        skill_category VARCHAR(100),
        proficiency_level ENUM('beginner', 'intermediate', 'advanced', 'expert') DEFAULT 'beginner',
        verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS student_goals (
        id INT PRIMARY KEY AUTO_INCREMENT,
        student_id INT NOT NULL,
        goal_title VARCHAR(255) NOT NULL,
        goal_description TEXT,
        target_date DATE,
        status ENUM('pending', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
        progress_percentage INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME,
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Student Features enhanced\n');

    // Enhancement 3: Advanced Teacher Portal
    console.log('[3/10] Enhancing Teacher Portal...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS teacher_resources (
        id INT PRIMARY KEY AUTO_INCREMENT,
        teacher_id INT NOT NULL,
        resource_title VARCHAR(255) NOT NULL,
        resource_type ENUM('lesson_plan', 'worksheet', 'presentation', 'video', 'document', 'other') NOT NULL,
        subject VARCHAR(100),
        grade_level VARCHAR(50),
        file_url VARCHAR(500),
        description TEXT,
        downloads INT DEFAULT 0,
        rating DECIMAL(3,2) DEFAULT 0.00,
        is_public BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS teacher_feedback (
        id INT PRIMARY KEY AUTO_INCREMENT,
        teacher_id INT NOT NULL,
        student_id INT NOT NULL,
        feedback_type ENUM('academic', 'behavioral', 'attendance', 'general') NOT NULL,
        feedback_text TEXT NOT NULL,
        rating INT CHECK (rating BETWEEN 1 AND 5),
        is_private BOOLEAN DEFAULT FALSE,
        parent_notified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Teacher Portal enhanced\n');

    // Enhancement 4: Advanced Parent Portal
    console.log('[4/10] Enhancing Parent Portal...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS parent_meetings (
        id INT PRIMARY KEY AUTO_INCREMENT,
        parent_id INT NOT NULL,
        teacher_id INT,
        meeting_type ENUM('scheduled', 'emergency', 'routine', 'disciplinary') NOT NULL,
        meeting_date DATETIME NOT NULL,
        duration_minutes INT DEFAULT 30,
        location VARCHAR(255),
        agenda TEXT,
        notes TEXT,
        status ENUM('scheduled', 'completed', 'cancelled', 'rescheduled') DEFAULT 'scheduled',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS parent_concerns (
        id INT PRIMARY KEY AUTO_INCREMENT,
        parent_id INT NOT NULL,
        student_id INT NOT NULL,
        concern_type ENUM('academic', 'behavioral', 'health', 'social', 'other') NOT NULL,
        concern_title VARCHAR(255) NOT NULL,
        concern_description TEXT NOT NULL,
        priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
        status ENUM('open', 'in_progress', 'resolved', 'closed') DEFAULT 'open',
        assigned_to INT,
        resolution TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        resolved_at DATETIME,
        FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Parent Portal enhanced\n');

    // Enhancement 5: Advanced Finance System
    console.log('[5/10] Enhancing Finance System...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS payment_plans (
        id INT PRIMARY KEY AUTO_INCREMENT,
        student_id INT NOT NULL,
        plan_name VARCHAR(255) NOT NULL,
        total_amount DECIMAL(10,2) NOT NULL,
        paid_amount DECIMAL(10,2) DEFAULT 0.00,
        installments INT NOT NULL,
        installment_amount DECIMAL(10,2) NOT NULL,
        frequency ENUM('weekly', 'monthly', 'quarterly', 'custom') DEFAULT 'monthly',
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status ENUM('active', 'completed', 'defaulted', 'cancelled') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS scholarships (
        id INT PRIMARY KEY AUTO_INCREMENT,
        scholarship_name VARCHAR(255) NOT NULL,
        description TEXT,
        amount DECIMAL(10,2) NOT NULL,
        type ENUM('full', 'partial', 'merit', 'need_based') NOT NULL,
        eligibility_criteria TEXT,
        application_deadline DATE,
        available_slots INT DEFAULT 1,
        status ENUM('active', 'closed', 'expired') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS scholarship_applications (
        id INT PRIMARY KEY AUTO_INCREMENT,
        scholarship_id INT NOT NULL,
        student_id INT NOT NULL,
        application_text TEXT NOT NULL,
        supporting_documents JSON,
        status ENUM('pending', 'under_review', 'approved', 'rejected') DEFAULT 'pending',
        reviewed_by INT,
        review_notes TEXT,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        reviewed_at DATETIME,
        FOREIGN KEY (scholarship_id) REFERENCES scholarships(id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Finance System enhanced\n');

    // Enhancement 6: Advanced Academic Features
    console.log('[6/10] Enhancing Academic Features...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS study_groups (
        id INT PRIMARY KEY AUTO_INCREMENT,
        group_name VARCHAR(255) NOT NULL,
        subject VARCHAR(100) NOT NULL,
        description TEXT,
        max_members INT DEFAULT 10,
        meeting_schedule VARCHAR(255),
        created_by INT NOT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS study_group_members (
        id INT PRIMARY KEY AUTO_INCREMENT,
        group_id INT NOT NULL,
        student_id INT NOT NULL,
        role ENUM('leader', 'member') DEFAULT 'member',
        joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (group_id) REFERENCES study_groups(id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_membership (group_id, student_id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS peer_tutoring (
        id INT PRIMARY KEY AUTO_INCREMENT,
        tutor_id INT NOT NULL,
        tutee_id INT NOT NULL,
        subject VARCHAR(100) NOT NULL,
        session_date DATETIME NOT NULL,
        duration_minutes INT DEFAULT 60,
        location VARCHAR(255),
        topics_covered TEXT,
        tutor_notes TEXT,
        tutee_feedback TEXT,
        rating INT CHECK (rating BETWEEN 1 AND 5),
        status ENUM('scheduled', 'completed', 'cancelled') DEFAULT 'scheduled',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (tutor_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (tutee_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Academic Features enhanced\n');

    // Enhancement 7: Advanced Communication System
    console.log('[7/10] Enhancing Communication System...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS announcements (
        id INT PRIMARY KEY AUTO_INCREMENT,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        announcement_type ENUM('general', 'urgent', 'academic', 'event', 'emergency') NOT NULL,
        target_audience ENUM('all', 'students', 'teachers', 'parents', 'staff', 'specific') DEFAULT 'all',
        priority ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
        published_by INT NOT NULL,
        publish_date DATETIME NOT NULL,
        expiry_date DATETIME,
        is_active BOOLEAN DEFAULT TRUE,
        views INT DEFAULT 0,
        attachments JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (published_by) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS announcement_reads (
        id INT PRIMARY KEY AUTO_INCREMENT,
        announcement_id INT NOT NULL,
        user_id INT NOT NULL,
        read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (announcement_id) REFERENCES announcements(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_read (announcement_id, user_id)
      )
    `);
    console.log('✅ Communication System enhanced\n');

    // Enhancement 8: Advanced Analytics
    console.log('[8/10] Enhancing Analytics System...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_activity_logs (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        activity_type VARCHAR(100) NOT NULL,
        activity_description TEXT,
        ip_address VARCHAR(45),
        user_agent TEXT,
        session_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_activity (user_id, created_at),
        INDEX idx_activity_type (activity_type)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS system_metrics (
        id INT PRIMARY KEY AUTO_INCREMENT,
        metric_name VARCHAR(100) NOT NULL,
        metric_value DECIMAL(15,2) NOT NULL,
        metric_unit VARCHAR(50),
        category VARCHAR(100),
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_metric_name (metric_name, recorded_at)
      )
    `);
    console.log('✅ Analytics System enhanced\n');

    // Enhancement 9: Advanced Notification System
    console.log('[9/10] Enhancing Notification System...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS notification_preferences (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        notification_type VARCHAR(100) NOT NULL,
        email_enabled BOOLEAN DEFAULT TRUE,
        sms_enabled BOOLEAN DEFAULT FALSE,
        push_enabled BOOLEAN DEFAULT TRUE,
        in_app_enabled BOOLEAN DEFAULT TRUE,
        frequency ENUM('instant', 'daily', 'weekly', 'never') DEFAULT 'instant',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_preference (user_id, notification_type)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS notification_queue (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        notification_type VARCHAR(100) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
        delivery_method ENUM('email', 'sms', 'push', 'in_app') NOT NULL,
        status ENUM('pending', 'sent', 'failed', 'cancelled') DEFAULT 'pending',
        scheduled_for DATETIME,
        sent_at DATETIME,
        error_message TEXT,
        retry_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_status (status, scheduled_for)
      )
    `);
    console.log('✅ Notification System enhanced\n');

    // Enhancement 10: Advanced Reporting
    console.log('[10/10] Enhancing Reporting System...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS custom_reports (
        id INT PRIMARY KEY AUTO_INCREMENT,
        report_name VARCHAR(255) NOT NULL,
        report_type VARCHAR(100) NOT NULL,
        description TEXT,
        query_template TEXT NOT NULL,
        parameters JSON,
        created_by INT NOT NULL,
        is_public BOOLEAN DEFAULT FALSE,
        run_count INT DEFAULT 0,
        last_run_at DATETIME,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS report_schedules (
        id INT PRIMARY KEY AUTO_INCREMENT,
        report_id INT NOT NULL,
        schedule_name VARCHAR(255) NOT NULL,
        frequency ENUM('daily', 'weekly', 'monthly', 'quarterly', 'yearly') NOT NULL,
        day_of_week INT,
        day_of_month INT,
        time_of_day TIME,
        recipients JSON NOT NULL,
        format ENUM('pdf', 'excel', 'csv', 'html') DEFAULT 'pdf',
        is_active BOOLEAN DEFAULT TRUE,
        last_run_at DATETIME,
        next_run_at DATETIME,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (report_id) REFERENCES custom_reports(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Reporting System enhanced\n');

    connection.release();
    console.log('\n✅ ALL FEATURES ENHANCED TO ADVANCED LEVEL!\n');
    console.log('Summary of enhancements:');
    console.log('1. ✅ Advanced User Management (2FA, login tracking, preferences)');
    console.log('2. ✅ Advanced Student Features (achievements, skills, goals)');
    console.log('3. ✅ Advanced Teacher Portal (resources, feedback)');
    console.log('4. ✅ Advanced Parent Portal (meetings, concerns)');
    console.log('5. ✅ Advanced Finance System (payment plans, scholarships)');
    console.log('6. ✅ Advanced Academic Features (study groups, peer tutoring)');
    console.log('7. ✅ Advanced Communication (announcements, read tracking)');
    console.log('8. ✅ Advanced Analytics (activity logs, metrics)');
    console.log('9. ✅ Advanced Notifications (preferences, queue)');
    console.log('10. ✅ Advanced Reporting (custom reports, schedules)');
    
  } catch (error) {
    console.error('❌ Error enhancing features:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

enhanceAllFeatures().catch(console.error);
