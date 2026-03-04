-- Parent Linking Applications System
-- Complete database schema for parent-child linking workflow

-- Applications table
CREATE TABLE IF NOT EXISTS parent_child_linking_applications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  application_code VARCHAR(50) UNIQUE NOT NULL,
  parent_name VARCHAR(255) NOT NULL,
  parent_phone VARCHAR(20) NOT NULL,
  parent_email VARCHAR(255),
  relationship VARCHAR(50) DEFAULT 'parent',
  child_first_name VARCHAR(100) NOT NULL,
  child_last_name VARCHAR(100) NOT NULL,
  child_gender ENUM('Male', 'Female') NOT NULL,
  child_trade_code VARCHAR(10) NOT NULL,
  child_level_number INT NOT NULL,
  matched_student_id INT,
  matched_student_code VARCHAR(50),
  matched_student_name VARCHAR(255),
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  rejection_reason TEXT,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP NULL,
  reviewed_by INT,
  INDEX idx_status (status),
  INDEX idx_parent_phone (parent_phone),
  INDEX idx_application_code (application_code),
  INDEX idx_matched_student (matched_student_id),
  FOREIGN KEY (matched_student_id) REFERENCES global_student_sheets(id) ON DELETE SET NULL,
  FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Parents table (if not exists)
CREATE TABLE IF NOT EXISTS parents (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(255),
  relationship VARCHAR(50) DEFAULT 'parent',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Parent-Student Links table (if not exists)
CREATE TABLE IF NOT EXISTS parent_student_links (
  id INT PRIMARY KEY AUTO_INCREMENT,
  parent_id INT NOT NULL,
  student_id INT NOT NULL,
  relationship VARCHAR(50) DEFAULT 'parent',
  linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  linked_by INT,
  UNIQUE KEY unique_parent_student (parent_id, student_id),
  INDEX idx_parent (parent_id),
  INDEX idx_student (student_id),
  FOREIGN KEY (parent_id) REFERENCES parents(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES global_student_sheets(id) ON DELETE CASCADE,
  FOREIGN KEY (linked_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample pending applications for testing
INSERT INTO parent_child_linking_applications 
(application_code, parent_name, parent_phone, parent_email, relationship,
 child_first_name, child_last_name, child_gender, child_trade_code, child_level_number,
 status, submitted_at)
VALUES
('APP-TEST-001', 'Jean MUGABO', '0788123456', 'jean@example.com', 'parent',
 'Alice', 'MUGABO', 'Female', 'SOD', 4, 'pending', NOW()),
('APP-TEST-002', 'Marie UWASE', '0788234567', 'marie@example.com', 'parent',
 'Bob', 'UWASE', 'Male', 'BDC', 3, 'pending', NOW()),
('APP-TEST-003', 'Paul NKUSI', '0788345678', NULL, 'guardian',
 'Claire', 'NKUSI', 'Female', 'AUT', 2, 'pending', NOW());

-- Update matched students if they exist
UPDATE parent_child_linking_applications a
LEFT JOIN global_student_sheets s ON 
  s.first_name = a.child_first_name AND 
  s.last_name = a.child_last_name AND
  s.trade_code = a.child_trade_code AND
  s.level_number = a.child_level_number
SET 
  a.matched_student_id = s.id,
  a.matched_student_code = s.student_code,
  a.matched_student_name = CONCAT(s.first_name, ' ', s.last_name)
WHERE a.matched_student_id IS NULL AND s.id IS NOT NULL;

-- Create view for easy querying
CREATE OR REPLACE VIEW v_parent_applications AS
SELECT 
  a.*,
  s.student_code as student_code,
  s.phone as student_phone,
  s.conduct_score,
  u.first_name as reviewer_first_name,
  u.last_name as reviewer_last_name,
  CONCAT(u.first_name, ' ', u.last_name) as reviewer_name
FROM parent_child_linking_applications a
LEFT JOIN global_student_sheets s ON a.matched_student_id = s.id
LEFT JOIN users u ON a.reviewed_by = u.id;

-- Success message
SELECT 'Parent Linking Applications System installed successfully!' as message;
SELECT COUNT(*) as pending_applications FROM parent_child_linking_applications WHERE status = 'pending';
