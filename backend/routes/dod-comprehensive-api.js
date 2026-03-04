/**
 * DOD COMPREHENSIVE API - Real Database Integration
 * =================================================
 * Advanced DOD (Director of Discipline) Management System
 * - Real data from global_student_sheets database
 * - All levels support (Level 1-3 with suffixes)
 * - Advanced filtering, search, sorting, pagination
 * - Complete student profiles with discipline, attendance, parents
 * - Real-time statistics and analytics
 */

const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

// =====================================
// DASHBOARD STATISTICS - Real Database
// =====================================

router.get('/dashboard/stats', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    const { level, trade } = req.query;
    
    // Build WHERE clause based on filters
    let whereClause = 'WHERE gss.status = "active"';
    const params = [];
    
    if (level && level !== 'all') {
      whereClause += ' AND gss.level_number = ?';
      params.push(parseInt(level));
    }
    
    if (trade && trade !== 'all') {
      whereClause += ' AND gss.trade_code = ?';
      params.push(trade);
    }

    // Student Statistics
    const [studentStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_students,
        COUNT(CASE WHEN gss.gender = 'Male' THEN 1 END) as male_students,
        COUNT(CASE WHEN gss.gender = 'Female' THEN 1 END) as female_students,
        AVG(gss.attendance_percentage) as avg_attendance,
        AVG(gss.gpa) as avg_gpa,
        AVG(gss.conduct_score) as avg_conduct_score,
        COUNT(CASE WHEN gss.conduct_score < 20 THEN 1 END) as at_risk_conduct
      FROM global_student_sheets gss
      ${whereClause}
    `, params);

    // Discipline Statistics
    const [disciplineStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_incidents,
        COUNT(CASE WHEN sdr.severity = 'critical' THEN 1 END) as critical_incidents,
        COUNT(CASE WHEN sdr.severity = 'high' THEN 1 END) as high_incidents,
        COUNT(CASE WHEN sdr.severity = 'medium' THEN 1 END) as medium_incidents,
        COUNT(CASE WHEN sdr.severity = 'low' THEN 1 END) as low_incidents,
        COUNT(CASE WHEN sdr.incident_date >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as recent_incidents,
        COUNT(CASE WHEN sdr.status = 'pending' THEN 1 END) as pending_incidents
      FROM student_discipline_records sdr
      JOIN global_student_sheets gss ON sdr.student_id = gss.student_id
      ${whereClause.replace('WHERE', 'AND').replace('gss.status = "active"', 'gss.student_id = gss.student_id')}
    `, params);

    // Leave Statistics
    const [leaveStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_leaves,
        COUNT(CASE WHEN slr.status = 'active' THEN 1 END) as active_leaves,
        COUNT(CASE WHEN slr.leave_type = 'sick' THEN 1 END) as sick_leaves,
        COUNT(CASE WHEN slr.leave_type = 'family' THEN 1 END) as family_leaves,
        COUNT(CASE WHEN slr.start_time >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as recent_leaves
      FROM student_leave_records slr
      JOIN global_student_sheets gss ON slr.student_id = gss.student_id
      ${whereClause.replace('WHERE', 'AND').replace('gss.status = "active"', 'gss.student_id = gss.student_id')}
    `, params);

    // Payment Statistics
    const [paymentStats] = await pool.execute(`
      SELECT 
        SUM(gss.total_fees) as total_fees,
        SUM(gss.paid_amount) as total_paid,
        SUM(gss.balance) as total_balance,
        COUNT(CASE WHEN gss.payment_status = 'unpaid' THEN 1 END) as unpaid_students,
        COUNT(CASE WHEN gss.payment_status = 'partial' THEN 1 END) as partial_students
      FROM global_student_sheets gss
      ${whereClause}
    `, params);

    // Trade Distribution
    const [tradeStats] = await pool.execute(`
      SELECT 
        gss.trade_code,
        gss.trade_name,
        COUNT(*) as student_count
      FROM global_student_sheets gss
      ${whereClause}
      GROUP BY gss.trade_code, gss.trade_name
      ORDER BY student_count DESC
    `, params);

    // Level Distribution
    const [levelStats] = await pool.execute(`
      SELECT 
        gss.level_number,
        gss.level_suffix,
        COUNT(*) as student_count
      FROM global_student_sheets gss
      ${whereClause}
      GROUP BY gss.level_number, gss.level_suffix
      ORDER BY gss.level_number, gss.level_suffix
    `, params);

    res.json({
      success: true,
      stats: {
        students: studentStats[0],
        discipline: disciplineStats[0],
        leaves: leaveStats[0],
        payments: paymentStats[0],
        trades: tradeStats,
        levels: levelStats
      }
    });
  } catch (error) {
    console.error('DOD dashboard stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// =====================================
// GET ALL STUDENTS - Advanced Filtering
// =====================================

router.get('/students/all', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    const {
      search,
      trade_code,
      level_number,
      level_suffix,
      gender,
      sort_by,
      sort_order,
      page,
      limit,
      has_discipline,
      min_conduct,
      max_conduct,
      min_attendance,
      payment_status
    } = req.query;

    let query = `
      SELECT 
        gss.*,
        (SELECT COUNT(*) FROM student_discipline_records WHERE student_id = gss.student_id) as discipline_count,
        (SELECT COUNT(*) FROM student_leave_records WHERE student_id = gss.student_id) as leave_count,
        (SELECT MAX(incident_date) FROM student_discipline_records WHERE student_id = gss.student_id) as last_incident_date
      FROM global_student_sheets gss
      WHERE gss.status = 'active'
    `;
    const params = [];

    // Search filter
    if (search) {
      query += ` AND (gss.first_name LIKE ? OR gss.last_name LIKE ? OR gss.student_code LIKE ? OR gss.phone LIKE ?)`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    // Trade filter
    if (trade_code && trade_code !== 'all') {
      query += ` AND gss.trade_code = ?`;
      params.push(trade_code);
    }

    // Level filter
    if (level_number) {
      query += ` AND gss.level_number = ?`;
      params.push(parseInt(level_number));
    }

    // Level suffix filter
    if (level_suffix && level_suffix !== 'all') {
      query += ` AND gss.level_suffix = ?`;
      params.push(level_suffix);
    }

    // Gender filter
    if (gender && gender !== 'all') {
      query += ` AND gss.gender = ?`;
      params.push(gender);
    }

    // Conduct score filters
    if (min_conduct) {
      query += ` AND gss.conduct_score >= ?`;
      params.push(parseFloat(min_conduct));
    }

    if (max_conduct) {
      query += ` AND gss.conduct_score <= ?`;
      params.push(parseFloat(max_conduct));
    }

    // Attendance filter
    if (min_attendance) {
      query += ` AND gss.attendance_percentage >= ?`;
      params.push(parseFloat(min_attendance));
    }

    // Payment status filter
    if (payment_status && payment_status !== 'all') {
      query += ` AND gss.payment_status = ?`;
      params.push(payment_status);
    }

    // Has discipline filter
    if (has_discipline === 'true') {
      query += ` AND (SELECT COUNT(*) FROM student_discipline_records WHERE student_id = gss.student_id) > 0`;
    }

    // Sorting
    const validSortFields = ['first_name', 'last_name', 'student_code', 'trade_code', 'level_number', 'conduct_score', 'attendance_percentage', 'gpa', 'created_at'];
    const sortField = validSortFields.includes(sort_by) ? sort_by : 'first_name';
    const sortDirection = sort_order === 'desc' ? 'DESC' : 'ASC';
    query += ` ORDER BY gss.${sortField} ${sortDirection}`;

    // Pagination
    const pageNum = parseInt(page) || 1;
    const limitNum = Math.min(parseInt(limit) || 50, 100);
    const offset = (pageNum - 1) * limitNum;
    query += ` LIMIT ? OFFSET ?`;
    params.push(limitNum, offset);

    const [students] = await pool.execute(query, params);

    // Get total count
    let countQuery = `
      SELECT COUNT(*) as total 
      FROM global_student_sheets gss 
      WHERE gss.status = 'active'
    `;
    const countParams = [];
    
    // Add same filters to count query
    if (search) {
      countQuery += ` AND (gss.first_name LIKE ? OR gss.last_name LIKE ? OR gss.student_code LIKE ? OR gss.phone LIKE ?)`;
      const searchTerm = `%${search}%`;
      countParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }
    if (trade_code && trade_code !== 'all') {
      countQuery += ` AND gss.trade_code = ?`;
      countParams.push(trade_code);
    }
    if (level_number) {
      countQuery += ` AND gss.level_number = ?`;
      countParams.push(parseInt(level_number));
    }
    if (level_suffix && level_suffix !== 'all') {
      countQuery += ` AND gss.level_suffix = ?`;
      countParams.push(level_suffix);
    }
    if (gender && gender !== 'all') {
      countQuery += ` AND gss.gender = ?`;
      countParams.push(gender);
    }
    if (min_conduct) {
      countQuery += ` AND gss.conduct_score >= ?`;
      countParams.push(parseFloat(min_conduct));
    }
    if (max_conduct) {
      countQuery += ` AND gss.conduct_score <= ?`;
      countParams.push(parseFloat(max_conduct));
    }
    if (min_attendance) {
      countQuery += ` AND gss.attendance_percentage >= ?`;
      countParams.push(parseFloat(min_attendance));
    }
    if (payment_status && payment_status !== 'all') {
      countQuery += ` AND gss.payment_status = ?`;
      countParams.push(payment_status);
    }
    if (has_discipline === 'true') {
      countQuery += ` AND (SELECT COUNT(*) FROM student_discipline_records WHERE student_id = gss.student_id) > 0`;
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      success: true,
      students: students,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: total,
        total_pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Get all students error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// =====================================
// GET STUDENTS BY LEVEL - Complete
// =====================================

router.get('/students/by-level/:level', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    const { level } = req.params;
    const { trade_code, suffix, search, page, limit } = req.query;

    let query = `
      SELECT 
        gss.*,
        (SELECT COUNT(*) FROM student_discipline_records WHERE student_id = gss.student_id) as discipline_count,
        (SELECT COUNT(*) FROM student_leave_records WHERE student_id = gss.student_id) as leave_count
      FROM global_student_sheets gss
      WHERE gss.status = 'active'
    `;
    const params = [];

    // Level filter
    if (level === 'all') {
      // Get all levels
    } else if (level === '1') {
      query += ` AND gss.level_number = 1`;
    } else if (level === '2') {
      query += ` AND gss.level_number = 2`;
    } else if (level === '3') {
      query += ` AND gss.level_number = 3`;
    } else {
      query += ` AND gss.level_number = ?`;
      params.push(parseInt(level));
    }

    // Trade filter
    if (trade_code && trade_code !== 'all') {
      query += ` AND gss.trade_code = ?`;
      params.push(trade_code);
    }

    // Suffix filter
    if (suffix && suffix !== 'all') {
      query += ` AND gss.level_suffix = ?`;
      params.push(suffix);
    }

    // Search
    if (search) {
      query += ` AND (gss.first_name LIKE ? OR gss.last_name LIKE ? OR gss.student_code LIKE ?)`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ` ORDER BY gss.first_name, gss.last_name`;

    // Pagination
    const pageNum = parseInt(page) || 1;
    const limitNum = Math.min(parseInt(limit) || 50, 100);
    const offset = (pageNum - 1) * limitNum;
    query += ` LIMIT ? OFFSET ?`;
    params.push(limitNum, offset);

    const [students] = await pool.execute(query, params);

    // Get counts by level
    const [levelCounts] = await pool.execute(`
      SELECT 
        level_number,
        level_suffix,
        COUNT(*) as count
      FROM global_student_sheets
      WHERE status = 'active'
      GROUP BY level_number, level_suffix
      ORDER BY level_number, level_suffix
    `);

    res.json({
      success: true,
      level: level,
      students: students,
      level_counts: levelCounts,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: students.length
      }
    });
  } catch (error) {
    console.error('Get students by level error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// =====================================
// GET STUDENTS BY TRADE - Complete
// =====================================

router.get('/students/by-trade/:trade', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    const { trade } = req.params;
    const { level, suffix, search, page, limit } = req.query;

    let query = `
      SELECT 
        gss.*,
        (SELECT COUNT(*) FROM student_discipline_records WHERE student_id = gss.student_id) as discipline_count,
        (SELECT COUNT(*) FROM student_leave_records WHERE student_id = gss.student_id) as leave_count
      FROM global_student_sheets gss
      WHERE gss.status = 'active'
    `;
    const params = [];

    // Trade filter
    if (trade && trade !== 'all') {
      query += ` AND gss.trade_code = ?`;
      params.push(trade);
    }

    // Level filter
    if (level && level !== 'all') {
      query += ` AND gss.level_number = ?`;
      params.push(parseInt(level));
    }

    // Suffix filter
    if (suffix && suffix !== 'all') {
      query += ` AND gss.level_suffix = ?`;
      params.push(suffix);
    }

    // Search
    if (search) {
      query += ` AND (gss.first_name LIKE ? OR gss.last_name LIKE ? OR gss.student_code LIKE ?)`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ` ORDER BY gss.level_number, gss.level_suffix, gss.first_name`;

    // Pagination
    const pageNum = parseInt(page) || 1;
    const limitNum = Math.min(parseInt(limit) || 50, 100);
    const offset = (pageNum - 1) * limitNum;
    query += ` LIMIT ? OFFSET ?`;
    params.push(limitNum, offset);

    const [students] = await pool.execute(query, params);

    // Get trade statistics
    const [tradeStats] = await pool.execute(`
      SELECT 
        trade_code,
        trade_name,
        COUNT(*) as total_students,
        AVG(conduct_score) as avg_conduct,
        AVG(attendance_percentage) as avg_attendance,
        AVG(gpa) as avg_gpa
      FROM global_student_sheets
      WHERE status = 'active' AND trade_code = ?
      GROUP BY trade_code, trade_name
    `, [trade]);

    res.json({
      success: true,
      trade: trade,
      students: students,
      trade_stats: tradeStats[0] || null,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: students.length
      }
    });
  } catch (error) {
    console.error('Get students by trade error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// =====================================
// GET SINGLE STUDENT COMPLETE PROFILE
// =====================================

router.get('/students/:student_id/profile', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    const { student_id } = req.params;

    // Get basic student info
    const [student] = await pool.execute(`
      SELECT * FROM global_student_sheets 
      WHERE student_id = ? AND status = 'active'
    `, [student_id]);

    if (student.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Get discipline records
    const [discipline] = await pool.execute(`
      SELECT * FROM student_discipline_records 
      WHERE student_id = ? 
      ORDER BY incident_date DESC
    `, [student_id]);

    // Get leave records
    const [leaves] = await pool.execute(`
      SELECT * FROM student_leave_records 
      WHERE student_id = ? 
      ORDER BY start_time DESC
    `, [student_id]);

    // Get attendance records (last 30 days)
    const [attendance] = await pool.execute(`
      SELECT * FROM student_attendance_records 
      WHERE student_id = ? 
      ORDER BY attendance_date DESC 
      LIMIT 30
    `, [student_id]);

    // Get linked parents
    let linkedParents = [];
    if (student[0].guardian_phone) {
      const [parents] = await pool.execute(`
        SELECT id, first_name, last_name, email, phone, role
        FROM users 
        WHERE role = 'parent' AND phone = ?
      `, [student[0].guardian_phone]);
      
      linkedParents = parents;

      // Get siblings (other children with same guardian phone)
      if (parents.length > 0) {
        const [siblings] = await pool.execute(`
          SELECT student_id, first_name, last_name, student_code, trade_code, trade_name, level_number, gender
          FROM global_student_sheets 
          WHERE guardian_phone = ? AND student_id != ? AND status = 'active'
        `, [student[0].guardian_phone, student_id]);
        
        linkedParents = parents.map(p => ({
          ...p,
          linked_children: siblings
        }));
      }
    }

    // Get payment history
    const [payments] = await pool.execute(`
      SELECT * FROM student_payment_records 
      WHERE student_id = ? 
      ORDER BY payment_date DESC 
      LIMIT 10
    `, [student_id]);

    // Get marks/subjects
    const [subjects] = await pool.execute(`
      SELECT * FROM student_subject_performance 
      WHERE student_id = ? 
      ORDER BY term, subject_name
    `, [student_id]);

    res.json({
      success: true,
      student: {
        ...student[0],
        discipline_records: discipline,
        leave_records: leaves,
        attendance_records: attendance,
        linked_parents: linkedParents,
        payment_records: payments,
        subject_performance: subjects
      }
    });
  } catch (error) {
    console.error('Get student profile error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// =====================================
// GET ALL TRADES AND LEVELS
// =====================================

router.get('/trades-levels', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    // Get all trades
    const [trades] = await pool.execute(`
      SELECT DISTINCT 
        trade_code, 
        trade_name,
        COUNT(*) as student_count
      FROM global_student_sheets 
      WHERE status = 'active'
      GROUP BY trade_code, trade_name
      ORDER BY trade_name
    `);

    // Get all levels
    const [levels] = await pool.execute(`
      SELECT DISTINCT 
        level_number, 
        level_suffix,
        COUNT(*) as student_count
      FROM global_student_sheets 
      WHERE status = 'active'
      GROUP BY level_number, level_suffix
      ORDER BY level_number, level_suffix
    `);

    // Get all level suffixes for each level
    const [levelSuffixes] = await pool.execute(`
      SELECT DISTINCT 
        level_number,
        GROUP_CONCAT(DISTINCT level_suffix ORDER BY level_suffix) as suffixes
      FROM global_student_sheets 
      WHERE status = 'active' AND level_suffix IS NOT NULL
      GROUP BY level_number
      ORDER BY level_number
    `);

    res.json({
      success: true,
      trades: trades,
      levels: levels,
      level_suffixes: levelSuffixes
    });
  } catch (error) {
    console.error('Get trades and levels error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// =====================================
// RECENT ACTIVITIES
// =====================================

router.get('/activities/recent', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    const { limit } = req.query;
    const limitNum = parseInt(limit) || 20;

    // Recent discipline incidents
    const [recentDiscipline] = await pool.execute(`
      SELECT 
        sdr.*,
        gss.first_name,
        gss.last_name,
        gss.student_code,
        gss.trade_code,
        gss.level_number
      FROM student_discipline_records sdr
      JOIN global_student_sheets gss ON sdr.student_id = gss.student_id
      WHERE gss.status = 'active'
      ORDER BY sdr.created_at DESC
      LIMIT ?
    `, [limitNum]);

    // Recent leaves
    const [recentLeaves] = await pool.execute(`
      SELECT 
        slr.*,
        gss.first_name,
        gss.last_name,
        gss.student_code,
        gss.trade_code,
        gss.level_number
      FROM student_leave_records slr
      JOIN global_student_sheets gss ON slr.student_id = gss.student_id
      WHERE gss.status = 'active'
      ORDER BY slr.created_at DESC
      LIMIT ?
    `, [limitNum]);

    // Recent attendance issues
    const [recentAttendance] = await pool.execute(`
      SELECT 
        sar.*,
        gss.first_name,
        gss.last_name,
        gss.student_code,
        gss.trade_code,
        gss.level_number
      FROM student_attendance_records sar
      JOIN global_student_sheets gss ON sar.student_id = gss.student_id
      WHERE gss.status = 'active' AND sar.status = 'absent'
      ORDER BY sar.attendance_date DESC
      LIMIT ?
    `, [limitNum]);

    res.json({
      success: true,
      activities: {
        discipline: recentDiscipline,
        leaves: recentLeaves,
        attendance: recentAttendance
      }
    });
  } catch (error) {
    console.error('Get recent activities error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// =====================================
// AT-RISK STUDENTS
// =====================================

router.get('/students/at-risk', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    const { type, trade_code, level_number } = req.query;
    
    let whereClause = 'WHERE gss.status = "active"';
    const params = [];

    if (trade_code && trade_code !== 'all') {
      whereClause += ' AND gss.trade_code = ?';
      params.push(trade_code);
    }

    if (level_number) {
      whereClause += ' AND gss.level_number = ?';
      params.push(parseInt(level_number));
    }

    // At-risk categories
    let query = '';
    
    if (type === 'conduct') {
      query = `
        SELECT 
          gss.*,
          (SELECT COUNT(*) FROM student_discipline_records WHERE student_id = gss.student_id) as incident_count
        FROM global_student_sheets gss
        ${whereClause} AND gss.conduct_score < 20
        ORDER BY gss.conduct_score ASC
        LIMIT 50
      `;
    } else if (type === 'attendance') {
      query = `
        SELECT * FROM global_student_sheets gss
        ${whereClause} AND gss.attendance_percentage < 75
        ORDER BY gss.attendance_percentage ASC
        LIMIT 50
      `;
    } else if (type === 'academic') {
      query = `
        SELECT * FROM global_student_sheets gss
        ${whereClause} AND gss.gpa < 2.0
        ORDER BY gss.gpa ASC
        LIMIT 50
      `;
    } else if (type === 'payment') {
      query = `
        SELECT * FROM global_student_sheets gss
        ${whereClause} AND gss.balance > 0
        ORDER BY gss.balance DESC
        LIMIT 50
      `;
    } else {
      // All at-risk
      query = `
        SELECT 
          gss.*,
          (SELECT COUNT(*) FROM student_discipline_records WHERE student_id = gss.student_id) as incident_count,
          CASE 
            WHEN gss.conduct_score < 20 THEN 'conduct'
            WHEN gss.attendance_percentage < 75 THEN 'attendance'
            WHEN gss.gpa < 2.0 THEN 'academic'
            WHEN gss.balance > 0 THEN 'payment'
          END as risk_type
        FROM global_student_sheets gss
        ${whereClause} AND (
          gss.conduct_score < 20 OR 
          gss.attendance_percentage < 75 OR 
          gss.gpa < 2.0 OR 
          gss.balance > 0
        )
        ORDER BY 
          CASE 
            WHEN gss.conduct_score < 20 THEN 1
            WHEN gss.attendance_percentage < 75 THEN 2
            WHEN gss.gpa < 2.0 THEN 3
            ELSE 4
          END
        LIMIT 50
      `;
    }

    const [students] = await pool.execute(query, params);

    res.json({
      success: true,
      at_risk_students: students,
      count: students.length
    });
  } catch (error) {
    console.error('Get at-risk students error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// =====================================
// DISCIPLINE RECORDS
// =====================================

router.get('/discipline/records', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    const { student_id, severity, start_date, end_date, status, limit } = req.query;

    let query = `
      SELECT 
        sdr.*,
        gss.first_name,
        gss.last_name,
        gss.student_code,
        gss.trade_code,
        gss.level_number,
        gss.level_suffix,
        gss.guardian_name,
        gss.guardian_phone,
        u.first_name as recorded_by_first_name,
        u.last_name as recorded_by_last_name
      FROM student_discipline_records sdr
      JOIN global_student_sheets gss ON sdr.student_id = gss.student_id
      LEFT JOIN users u ON sdr.recorded_by = u.id
      WHERE gss.status = 'active'
    `;
    const params = [];

    if (student_id) {
      query += ` AND sdr.student_id = ?`;
      params.push(student_id);
    }

    if (severity && severity !== 'all') {
      query += ` AND sdr.severity = ?`;
      params.push(severity);
    }

    if (start_date) {
      query += ` AND sdr.incident_date >= ?`;
      params.push(start_date);
    }

    if (end_date) {
      query += ` AND sdr.incident_date <= ?`;
      params.push(end_date);
    }

    if (status && status !== 'all') {
      query += ` AND sdr.status = ?`;
      params.push(status);
    }

    query += ` ORDER BY sdr.incident_date DESC, sdr.created_at DESC`;
    query += ` LIMIT ?`;
    params.push(parseInt(limit) || 100);

    const [records] = await pool.execute(query, params);

    res.json({
      success: true,
      records: records,
      count: records.length
    });
  } catch (error) {
    console.error('Get discipline records error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// =====================================
// LEAVE RECORDS
// =====================================

router.get('/leave/records', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    const { student_id, status, leave_type, start_date, end_date, limit } = req.query;

    let query = `
      SELECT 
        slr.*,
        gss.first_name,
        gss.last_name,
        gss.student_code,
        gss.trade_code,
        gss.level_number,
        gss.level_suffix,
        gss.guardian_phone,
        u.first_name as approved_by_first_name,
        u.last_name as approved_by_last_name
      FROM student_leave_records slr
      JOIN global_student_sheets gss ON slr.student_id = gss.student_id
      LEFT JOIN users u ON slr.approved_by = u.id
      WHERE gss.status = 'active'
    `;
    const params = [];

    if (student_id) {
      query += ` AND slr.student_id = ?`;
      params.push(student_id);
    }

    if (status && status !== 'all') {
      query += ` AND slr.status = ?`;
      params.push(status);
    }

    if (leave_type && leave_type !== 'all') {
      query += ` AND slr.leave_type = ?`;
      params.push(leave_type);
    }

    if (start_date) {
      query += ` AND slr.start_time >= ?`;
      params.push(start_date);
    }

    if (end_date) {
      query += ` AND slr.end_time <= ?`;
      params.push(end_date);
    }

    query += ` ORDER BY slr.start_time DESC`;
    query += ` LIMIT ?`;
    params.push(parseInt(limit) || 100);

    const [records] = await pool.execute(query, params);

    res.json({
      success: true,
      records: records,
      count: records.length
    });
  } catch (error) {
    console.error('Get leave records error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// =====================================
// SEARCH STUDENTS - Quick Search
// =====================================

router.get('/students/search', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    const { q, limit } = req.query;

    if (!q || q.length < 2) {
      return res.json({ success: true, students: [] });
    }

    const searchTerm = `%${q}%`;
    const limitNum = parseInt(limit) || 20;

    const [students] = await pool.execute(`
      SELECT 
        student_id,
        student_code,
        first_name,
        last_name,
        trade_code,
        trade_name,
        level_number,
        level_suffix,
        gender,
        phone,
        conduct_score,
        attendance_percentage,
        gpa
      FROM global_student_sheets
      WHERE status = 'active' AND (
        first_name LIKE ? OR 
        last_name LIKE ? OR 
        student_code LIKE ? OR 
        phone LIKE ?
      )
      ORDER BY first_name, last_name
      LIMIT ?
    `, [searchTerm, searchTerm, searchTerm, searchTerm, limitNum]);

    res.json({
      success: true,
      students: students,
      count: students.length
    });
  } catch (error) {
    console.error('Search students error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// =====================================
// STUDENT COUNT BY FILTERS
// =====================================

router.get('/students/count', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    const { trade_code, level_number, level_suffix, gender } = req.query;

    let query = `
      SELECT COUNT(*) as count 
      FROM global_student_sheets 
      WHERE status = 'active'
    `;
    const params = [];

    if (trade_code && trade_code !== 'all') {
      query += ` AND trade_code = ?`;
      params.push(trade_code);
    }

    if (level_number) {
      query += ` AND level_number = ?`;
      params.push(parseInt(level_number));
    }

    if (level_suffix && level_suffix !== 'all') {
      query += ` AND level_suffix = ?`;
      params.push(level_suffix);
    }

    if (gender && gender !== 'all') {
      query += ` AND gender = ?`;
      params.push(gender);
    }

    const [result] = await pool.execute(query, params);

    res.json({
      success: true,
      count: result[0].count
    });
  } catch (error) {
    console.error('Get student count error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// =====================================
// PARENT INFORMATION
// =====================================

router.get('/parents/:student_id', authenticateToken, requireRole(['dod', 'matron', 'patron', 'admin', 'headmaster']), async (req, res) => {
  try {
    const { student_id } = req.params;

    const [student] = await pool.execute(`
      SELECT guardian_name, guardian_phone, guardian_email, guardian_relationship
      FROM global_student_sheets
      WHERE student_id = ? AND status = 'active'
    `, [student_id]);

    if (student.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Find parent users with same phone
    let parents = [];
    if (student[0].guardian_phone) {
      const [parentUsers] = await pool.execute(`
        SELECT id, first_name, last_name, email, phone, role, is_active
        FROM users
        WHERE role = 'parent' AND phone = ?
      `, [student[0].guardian_phone]);

      parents = parentUsers;
    }

    // Get siblings
    let siblings = [];
    if (student[0].guardian_phone) {
      const [siblingResults] = await pool.execute(`
        SELECT student_id, first_name, last_name, student_code, trade_code, trade_name, level_number, level_suffix, gender
        FROM global_student_sheets
        WHERE guardian_phone = ? AND student_id != ? AND status = 'active'
      `, [student[0].guardian_phone, student_id]);

      siblings = siblingResults;
    }

    res.json({
      success: true,
      student_id: student_id,
      guardian: {
        name: student[0].guardian_name,
        phone: student[0].guardian_phone,
        email: student[0].guardian_email,
        relationship: student[0].guardian_relationship
      },
      parent_accounts: parents,
      siblings: siblings
    });
  } catch (error) {
    console.error('Get parent info error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
