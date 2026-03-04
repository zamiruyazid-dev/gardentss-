const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { notifyConductRemoved } = require('../middleware/parentNotificationSystem');

// Remove conduct and notify parents
router.post('/remove-conduct', authenticateToken, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    const staffId = req.user.userId || req.user.id;
    const {
      student_id,
      incident_type,
      severity,
      description,
      points_deducted
    } = req.body;
    
    // Get staff info
    const [staff] = await connection.execute(
      'SELECT first_name, last_name, role FROM users WHERE id = ?',
      [staffId]
    );
    
    if (staff.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Staff not found' });
    }
    
    // Get student info
    const [students] = await connection.execute(
      'SELECT id, student_code, first_name, last_name, conduct_score FROM global_student_sheets WHERE id = ?',
      [student_id]
    );
    
    if (students.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    const student = students[0];
    const currentScore = student.conduct_score || 40;
    const newScore = Math.max(0, currentScore - points_deducted);
    
    // Create conduct record
    const [conductResult] = await connection.execute(`
      INSERT INTO student_conduct_records (
        student_id, incident_type, severity, description,
        points_deducted, recorded_by, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'active', NOW())
    `, [student_id, incident_type, severity, description, points_deducted, staffId]);
    
    // Update student conduct score
    await connection.execute(
      'UPDATE global_student_sheets SET conduct_score = ? WHERE id = ?',
      [newScore, student_id]
    );
    
    // Calculate grade
    let grade = 'F';
    if (newScore >= 36) grade = 'A';
    else if (newScore >= 32) grade = 'B';
    else if (newScore >= 28) grade = 'C';
    else if (newScore >= 24) grade = 'D';
    
    await connection.execute(
      'UPDATE global_student_sheets SET conduct_grade = ? WHERE id = ?',
      [grade, student_id]
    );
    
    await connection.commit();
    
    // Notify parents
    const conductData = {
      incident_type,
      severity,
      description,
      points_deducted,
      remaining_score: newScore,
      removed_by_name: `${staff[0].first_name} ${staff[0].last_name} (${staff[0].role})`
    };
    
    const notificationResult = await notifyConductRemoved(student_id, conductData, staffId);
    
    res.json({
      success: true,
      message: 'Conduct removed and parents notified',
      conduct_id: conductResult.insertId,
      new_score: newScore,
      grade,
      parents_notified: notificationResult.parents_notified || 0
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Remove conduct error:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// Get conduct history
router.get('/conduct-history/:studentId', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.params;
    
    const [records] = await pool.execute(`
      SELECT 
        scr.*,
        u.first_name as recorded_by_first,
        u.last_name as recorded_by_last,
        u.role as recorded_by_role
      FROM student_conduct_records scr
      LEFT JOIN users u ON scr.recorded_by = u.id
      WHERE scr.student_id = ?
      ORDER BY scr.created_at DESC
    `, [studentId]);
    
    res.json({
      success: true,
      records: records.map(r => ({
        ...r,
        recorded_by_name: `${r.recorded_by_first} ${r.recorded_by_last}`,
        recorded_by_role: r.recorded_by_role
      }))
    });
  } catch (error) {
    console.error('Get conduct history error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
