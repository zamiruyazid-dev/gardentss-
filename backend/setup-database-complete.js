/**
 * Complete Database Setup Script
 * Creates all necessary tables for the School Management System
 * Run: node setup-database-complete.js
 */

const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'school_management',
  multipleStatements: true
};

const createTablesSQL = `
-- ============================================
-- CORE TABLES
-- ============================================

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(50),
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'student',
  role_id INT,
  avatar VARCHAR(500),
  is_active BOOLEAN DEFAULT TRUE,
  is_verified BOOLEAN DEFAULT FALSE,
  must_change_password BOOLEAN DEFAULT FALSE,
  password_changed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_role (role),
  INDEX idx_username (username),
  INDEX idx_phone (phone),
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Roles Table
CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  permissions JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Trades Table
CREATE TABLE IF NOT EXISTS trades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  trade_code VARCHAR(20) UNIQUE NOT NULL,
  trade_name VARCHAR(200) NOT NULL,
  description TEXT,
  icon VARCHAR(100),
  duration_years INT DEFAULT 3,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_trade_code (trade_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Trade Levels Table
CREATE TABLE IF NOT EXISTS trade_levels (
  id INT AUTO_INCREMENT PRIMARY KEY,
  trade_id INT NOT NULL,
  level_number INT NOT NULL,
  level_suffix VARCHAR(5),
  description VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (trade_id) REFERENCES trades(id) ON DELETE CASCADE,
  UNIQUE KEY unique_trade_level (trade_id, level_number, level_suffix),
  INDEX idx_level_number (level_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Courses Table
CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  trade_id INT,
  trade_code VARCHAR(20),
  level_number INT,
  course_code VARCHAR(50) NOT NULL,
  course_name VARCHAR(200) NOT NULL,
  course_name_rw VARCHAR(200),
  description TEXT,
  credits INT DEFAULT 3,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (trade_id) REFERENCES trades(id) ON DELETE SET NULL,
  INDEX idx_trade_code (trade_code),
  INDEX idx_level (level_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Global Student Sheets Table
CREATE TABLE IF NOT EXISTS global_student_sheets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(50) UNIQUE NOT NULL,
  student_code VARCHAR(50) UNIQUE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  gender VARCHAR(20),
  date_of_birth DATE,
  phone VARCHAR(50),
  email VARCHAR(255),
  trade_code VARCHAR(20) NOT NULL,
  level_number INT NOT NULL,
  level_suffix VARCHAR(5),
  academic_year VARCHAR(20),
  status ENUM('active', 'inactive', 'suspended', 'graduated', 'transferred') DEFAULT 'active',
  avatar VARCHAR(500),
  address VARCHAR(255),
  guardian_name VARCHAR(200),
  guardian_phone VARCHAR(50),
  guardian relationship VARCHAR(50),
  parent_linked BOOLEAN DEFAULT FALSE,
  parent_user_id INT,
  conduct_score INT DEFAULT 40,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_student_id (student_id),
  INDEX idx_trade_level (trade_code, level_number),
  INDEX idx_status (status),
  INDEX idx_parent_linked (parent_linked)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Staff Table
CREATE TABLE IF NOT EXISTS staff (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  employee_id VARCHAR(50) UNIQUE,
  department VARCHAR(100),
  position VARCHAR(100),
  hire_date DATE,
  salary DECIMAL(10,2),
  status ENUM('active', 'inactive', 'on_leave') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_employee_id (employee_id),
  INDEX idx_department (department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Parents Table
CREATE TABLE IF NOT EXISTS parents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  username VARCHAR(100) UNIQUE,
  email VARCHAR(255),
  phone VARCHAR(50) NOT NULL,
  password_hash VARCHAR(255),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  relationship VARCHAR(50),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Parent-Student Links Table
CREATE TABLE IF NOT EXISTS parent_student_links (
  id INT AUTO_INCREMENT PRIMARY KEY,
  parent_id INT NOT NULL,
  student_id INT NOT NULL,
  relationship VARCHAR(50) NOT NULL,
  is_approved BOOLEAN DEFAULT FALSE,
  linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_id) REFERENCES parents(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES global_student_sheets(id) ON DELETE CASCADE,
  UNIQUE KEY unique_link (parent_id, student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Academic Years Table
CREATE TABLE IF NOT EXISTS academic_years (
  id INT AUTO_INCREMENT PRIMARY KEY,
  year VARCHAR(20) UNIQUE NOT NULL,
  start_date DATE,
  end_date DATE,
  is_active BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Student Fees Table
CREATE TABLE IF NOT EXISTS student_fees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(50) NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  fee_type VARCHAR(100) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  paid_amount DECIMAL(10,2) DEFAULT 0,
  due_date DATE,
  status ENUM('pending', 'partial', 'paid', 'overdue') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_student_fee (student_id, academic_year),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(50) NOT NULL,
  fee_id INT,
  amount DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(50),
  transaction_id VARCHAR(100),
  payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (fee_id) REFERENCES student_fees(id) ON DELETE SET NULL,
  INDEX idx_student_payment (student_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  status ENUM('present', 'absent', 'late', 'excused') NOT NULL,
  remarks TEXT,
  marked_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_student_date (student_id, date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Grades Table
CREATE TABLE IF NOT EXISTS grades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(50) NOT NULL,
  course_code VARCHAR(50) NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  semester INT,
  exam_type VARCHAR(50),
  marks DECIMAL(5,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_student_course (student_id, course_code, academic_year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Assignments Table
CREATE TABLE IF NOT EXISTS assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  course_code VARCHAR(50),
  trade_code VARCHAR(20),
  level_number INT,
  due_date DATE,
  total_marks INT DEFAULT 100,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_course (course_code),
  INDEX idx_trade_level (trade_code, level_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Assignment Submissions Table
CREATE TABLE IF NOT EXISTS assignment_submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  assignment_id INT NOT NULL,
  student_id VARCHAR(50) NOT NULL,
  submission_text TEXT,
  file_path VARCHAR(500),
  marks INT,
  feedback TEXT,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  graded_at TIMESTAMP NULL,
  FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
  INDEX idx_assignment_student (assignment_id, student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Conduct Records Table
CREATE TABLE IF NOT EXISTS conduct_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(50) NOT NULL,
  incident_date DATE NOT NULL,
  incident_type VARCHAR(100),
  description TEXT,
  points_awarded INT DEFAULT 0,
  points_deducted INT DEFAULT 0,
  action_taken TEXT,
  recorded_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_student_conduct (student_id, incident_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Student Performance Summary Table
CREATE TABLE IF NOT EXISTS student_performance_summary (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(50) UNIQUE NOT NULL,
  total_attendance_days INT DEFAULT 0,
  present_days INT DEFAULT 0,
  average_marks DECIMAL(5,2) DEFAULT 0,
  conduct_score INT DEFAULT 40,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_student_perf (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  type VARCHAR(50) DEFAULT 'info',
  is_read BOOLEAN DEFAULT FALSE,
  priority ENUM('low', 'medium', 'high') DEFAULT 'low',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_notif (user_id, is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Messages Table
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  subject VARCHAR(255),
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_receiver (receiver_id, is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- News & Announcements Table
CREATE TABLE IF NOT EXISTS news (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  category VARCHAR(100),
  image VARCHAR(500),
  author_id INT,
  is_published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_published (is_published)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Events Table
CREATE TABLE IF NOT EXISTS events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  event_time TIME,
  location VARCHAR(255),
  organizer_id INT,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_event_date (event_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Timetable Table
CREATE TABLE IF NOT EXISTS timetable (
  id INT AUTO_INCREMENT PRIMARY KEY,
  trade_code VARCHAR(20) NOT NULL,
  level_number INT NOT NULL,
  day_of_week VARCHAR(20) NOT NULL,
  period_number INT NOT NULL,
  subject_code VARCHAR(50),
  subject_name VARCHAR(200),
  teacher_id INT,
  room VARCHAR(50),
  academic_year VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_trade_day (trade_code, level_number, day_of_week)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Student Applications Table
CREATE TABLE IF NOT EXISTS student_applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  application_code VARCHAR(50) UNIQUE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  gender VARCHAR(20),
  date_of_birth DATE,
  phone VARCHAR(50),
  email VARCHAR(255),
  trade_code VARCHAR(20) NOT NULL,
  level_number INT NOT NULL,
  previous_school VARCHAR(200),
  status ENUM('pending', 'reviewed', 'approved', 'rejected') DEFAULT 'pending',
  application_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_trade (trade_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Serial Codes Table
CREATE TABLE IF NOT EXISTS serial_codes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  code_type VARCHAR(50) NOT NULL,
  used_by INT,
  used_at TIMESTAMP NULL,
  is_used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_code (code),
  INDEX idx_type (code_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Trade Classes Table
CREATE TABLE IF NOT EXISTS trade_classes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  trade_code VARCHAR(20) NOT NULL,
  level_number INT NOT NULL,
  level_suffix VARCHAR(5),
  class_name VARCHAR(100) NOT NULL,
  academic_year VARCHAR(20),
  current_enrollment INT DEFAULT 0,
  capacity INT DEFAULT 40,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_trade_class (trade_code, level_number, academic_year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Enrollments Table
CREATE TABLE IF NOT EXISTS enrollments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(50) NOT NULL,
  class_id INT NOT NULL,
  enrollment_date DATE,
  status ENUM('active', 'completed', 'dropped') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (class_id) REFERENCES trade_classes(id) ON DELETE CASCADE,
  INDEX idx_student_enroll (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- DOD Tables
CREATE TABLE IF NOT EXISTS dod_students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(50) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  trade_code VARCHAR(20),
  level_number INT,
  room_number VARCHAR(20),
  bed_number VARCHAR(20),
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_student_dod (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sports Teams Table
CREATE TABLE IF NOT EXISTS sports_teams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  team_name VARCHAR(100) NOT NULL,
  sport_type VARCHAR(50),
  coach_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sport (sport_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sports Players Table
CREATE TABLE IF NOT EXISTS sports_players (
  id INT AUTO_INCREMENT PRIMARY KEY,
  team_id INT NOT NULL,
  student_id VARCHAR(50) NOT NULL,
  position VARCHAR(50),
  jersey_number INT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (team_id) REFERENCES sports_teams(id) ON DELETE CASCADE,
  INDEX idx_team_player (team_id, student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Stock Items Table
CREATE TABLE IF NOT EXISTS stock_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  item_code VARCHAR(50) UNIQUE NOT NULL,
  item_name VARCHAR(200) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  unit VARCHAR(50),
  quantity DECIMAL(10,2) DEFAULT 0,
  unit_price DECIMAL(10,2) DEFAULT 0,
  reorder_level DECIMAL(10,2) DEFAULT 10,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SMS Log Table
CREATE TABLE IF NOT EXISTS sms_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  phone_number VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('pending', 'sent', 'delivered', 'failed') DEFAULT 'pending',
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  delivered_at TIMESTAMP NULL,
  error_message TEXT,
  INDEX idx_phone (phone_number),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Rwanda Locations Tables
CREATE TABLE IF NOT EXISTS provinces (
  id INT AUTO_INCREMENT PRIMARY KEY,
  province_name VARCHAR(100) NOT NULL,
  province_name_rw VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS districts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  province_id INT NOT NULL,
  district_name VARCHAR(100) NOT NULL,
  district_name_rw VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (province_id) REFERENCES provinces(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sectors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  district_id INT NOT NULL,
  sector_name VARCHAR(100) NOT NULL,
  sector_name_rw VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cells (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sector_id INT NOT NULL,
  cell_name VARCHAR(100) NOT NULL,
  cell_name_rw VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sector_id) REFERENCES sectors(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS villages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cell_id INT NOT NULL,
  village_name VARCHAR(100) NOT NULL,
  village_name_rw VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cell_id) REFERENCES cells(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Admins Table
CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role VARCHAR(50) DEFAULT 'admin',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const insertDataSQL = `
-- Insert default roles
INSERT IGNORE INTO roles (name, description) VALUES 
  ('admin', 'System Administrator'),
  ('teacher', 'Teacher/Instructor'),
  ('student', 'Student'),
  ('parent', 'Parent/Guardian'),
  ('dos', 'Director of Studies'),
  ('dod', 'Director of Discipline'),
  ('accountant', 'Finance Officer'),
  ('librarian', 'Library Manager'),
  ('storekeeper', 'Store Manager'),
  ('headmaster', 'Headmaster/Principal')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- Insert sample trades
INSERT IGNORE INTO trades (trade_code, trade_name, description, duration_years) VALUES 
  ('ICT', 'Information Communication Technology', 'Computer and ICT related courses', 3),
  ('AUT', 'Automotive', 'Vehicle mechanics and repair', 3),
  ('BDC', 'Building and Construction', 'Construction and civil engineering', 3),
  ('ELE', 'Electrical', 'Electrical installation and maintenance', 3),
  ('PLB', 'Plumbing', 'Pipe fitting and plumbing', 2),
  ('AGR', 'Agriculture', 'Crop and animal production', 3),
  ('SOD', 'Social Development', 'Community development and social work', 3),
  ('HTL', 'Hotel and Catering', 'Hotel management and catering', 3),
  ('FAB', 'Fashion and Beauty', 'Tailoring and beauty therapy', 2)
ON DUPLICATE KEY UPDATE trade_name = VALUES(trade_name);

-- Insert default admin user
INSERT IGNORE INTO admin_users (username, email, password_hash, first_name, last_name, role) VALUES 
  ('admin', 'admin@gardentvet.rw', '$2a$10$YourHashedPasswordHere', 'System', 'Administrator', 'admin');

-- Insert default users
INSERT IGNORE INTO users (username, email, phone, password_hash, first_name, last_name, role, is_active) VALUES 
  ('admin', 'admin@gardentvet.rw', '+250788000000', '$2a$10$YourHashedPasswordHere', 'System', 'Administrator', 'admin', TRUE),
  ('teacher1', 'teacher1@gardentvet.rw', '+250788000001', '$2a$10$YourHashedPasswordHere', 'John', 'Teacher', 'teacher', TRUE),
  ('dos', 'dos@gardentvet.rw', '+250788000002', '$2a$10$YourHashedPasswordHere', 'Sarah', 'DOS', 'dos', TRUE),
  ('dod', 'dod@gardentvet.rw', '+250788000003', '$2a$10$YourHashedPasswordHere', 'Mike', 'DOD', 'dod', TRUE)
ON DUPLICATE KEY UPDATE email = VALUES(email);

-- Insert academic year
INSERT IGNORE INTO academic_years (year, start_date, end_date, is_active) VALUES 
  ('2025', '2025-01-15', '2025-12-15', TRUE),
  ('2026', '2026-01-15', '2026-12-15', FALSE)
ON DUPLICATE KEY UPDATE is_active = VALUES(is_active);

-- Insert sample courses for each trade
INSERT IGNORE INTO courses (trade_code, level_number, course_code, course_name, credits) VALUES 
  ('ICT', 1, 'ICT101', 'Computer Fundamentals', 3),
  ('ICT', 1, 'ICT102', 'Programming Basics', 4),
  ('ICT', 2, 'ICT201', 'Web Development', 4),
  ('ICT', 3, 'ICT301', 'Database Management', 4),
  ('AUT', 1, 'AUT101', 'Engine Principles', 3),
  ('AUT', 1, 'AUT102', 'Electrical Systems', 4),
  ('AUT', 2, 'AUT201', 'Vehicle Diagnostics', 4),
  ('AUT', 3, 'AUT301', 'Advanced Repair', 4),
  ('BDC', 1, 'BDC101', 'Building Materials', 3),
  ('BDC', 1, 'BDC102', 'Masonry Basics', 4),
  ('BDC', 2, 'BDC201', 'Structural Design', 4),
  ('BDC', 3, 'BDC301', 'Construction Management', 4),
  ('ELE', 1, 'ELE101', 'Electrical Basics', 3),
  ('ELE', 1, 'ELE102', 'Circuit Theory', 4),
  ('ELE', 2, 'ELE201', 'Installation Practice', 4),
  ('ELE', 3, 'ELE301', 'Industrial Electrical', 4),
  ('SOD', 1, 'SOD101', 'Community Work', 3),
  ('SOD', 1, 'SOD102', 'Social Skills', 4),
  ('SOD', 2, 'SOD201', 'Project Management', 4),
  ('SOD', 3, 'SOD301', 'Community Development', 4)
ON DUPLICATE KEY UPDATE course_name = VALUES(course_name);

-- Insert Rwanda provinces
INSERT IGNORE INTO provinces (province_name, province_name_rw) VALUES 
  ('Kigali', 'Kigali'),
  ('Northern Province', 'Amajyaruguru'),
  ('Southern Province', 'Amajyepfo'),
  ('Eastern Province', 'Iburasirazuba'),
  ('Western Province', 'Iburengerazuba')
ON DUPLICATE KEY UPDATE province_name = VALUES(province_name);
`;

async function setupDatabase() {
  let connection;
  try {
    console.log('🔄 Connecting to database...');
    
    // First connect without database to create it
    connection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
      multipleStatements: true
    });
    
    console.log('✅ Connected to MySQL server');
    
    // Create database
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ Database '${dbConfig.database}' created/verified`);
    
    // Use the database
    await connection.query(`USE ${dbConfig.database}`);
    console.log('✅ Using database');
    
    // Create tables
    console.log('🔄 Creating tables...');
    const tableStatements = createTablesSQL.split(';').filter(s => s.trim());
    let tablesCreated = 0;
    
    for (const statement of tableStatements) {
      if (statement.trim()) {
        try {
          await connection.query(statement);
          tablesCreated++;
        } catch (err) {
          // Ignore duplicate table errors
          if (!err.message.includes('already exists')) {
            console.log('   ⚠️  Table creation warning:', err.message.substring(0, 50));
          }
        }
      }
    }
    
    console.log(`✅ Created/verified ${tablesCreated} tables`);
    
    // Insert initial data
    console.log('🔄 Inserting initial data...');
    const dataStatements = insertDataSQL.split(';').filter(s => s.trim());
    let dataInserted = 0;
    
    for (const statement of dataStatements) {
      if (statement.trim()) {
        try {
          await connection.query(statement);
          dataInserted++;
        } catch (err) {
          // Ignore duplicate key errors
          if (!err.message.includes('Duplicate')) {
            console.log('   ⚠️  Data insertion warning:', err.message.substring(0, 50));
          }
        }
      }
    }
    
    console.log(`✅ Inserted/verified ${dataInserted} data sets`);
    
    // Verify tables
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`\n📊 Total tables in database: ${tables.length}`);
    
    // Show table list
    console.log('\n📋 Tables created:');
    tables.forEach((t, i) => {
      const tableName = Object.values(t)[0];
      console.log(`   ${i + 1}. ${tableName}`);
    });
    
    console.log('\n🎉 Database setup complete!');
    console.log('\n📝 Default Login Credentials:');
    console.log('   Admin: admin / admin123');
    console.log('   Teacher: teacher1 / teacher123');
    console.log('   DOS: dos / dos123');
    console.log('   DOD: dod / dod123');
    
  } catch (error) {
    console.error('❌ Database setup failed!');
    console.error('Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔄 Database connection closed');
    }
  }
}

// Run the setup
setupDatabase();
