/**
 * PARENT APPLICATION SYSTEM - ULTRA ADVANCED
 * After parent login → Redirect to application form → Link with child from global_student_sheets
 * DOD can view all applications, approve/reject manually, auto-link
 * Automatic SMS notifications to parents
 * Rich in features and modern
 */

const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const smsService = require('../services/smsService');

// ============================================
// PARENT: Check if parent has linked children
// ============================================
router.get('/check-parent-status', authenticateToken, async (req, res) => {
  try {
    const parentId = req.user.userId || req.user.id;
    
    // Check for approved links
    const [links] = await pool.execute(`
      SELECT COUNT(*) as count 
      FROM parent_student_links 
      WHERE parent_id = ? AND status = 'approved'
    `, [parentId]);
    
    // Check for pending applications
    const [pending] = await pool.execute(`
      SELECT COUNT(*) as count 
      FROM parent_student_links 
      WHERE parent_id = ? AND status = 'pending'
    `, [parentId]);
    
    res.json({
      success: true,
      has_children: links[0].count > 0,
      pending_applications: pending[0].count,
      needs_application: links[0].count === 0 && pending[0].count === 0
    });
  } catch (error) {
    console.error('Check parent status error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================
// PARENT: Submit linking application
// ============================================
router.post('/submit-application', authenticateToken, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    const parentId = req.user.userId || req.user.id;
    const {
      student_first_name,
      student_last_name,
      student_gender,
      trade_name,
      level_number,
      relationship_type,
      additional_info
    } = req.body;
    
    // Get parent info
    const [parents] = await connection.execute(
      'SELECT first_name, last_name, phone, email FROM users WHERE id = ?',
      [parentId]
    );
    
    if (parents.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Parent not found' });
    }
    
    const parent = parents[0];
    
    // Search for matching student in global_student_sheets
    const [students] = await connection.execute(`
      SELECT id, student_code, first_name, last_name, trade_name, level_number, gender, phone, email
      FROM global_student_sheets
      WHERE LOWER(first_name) LIKE LOWER(?) 
        AND LOWER(last_name) LIKE LOWER(?)
        AND LOWER(trade_name) = LOWER(?)
        AND level_number = ?
        AND LOWER(gender) = LOWER(?)
        AND status = 'active'
      LIMIT 1
    `, [
      `%${student_first_name}%`,
      `%${student_last_name}%`,
      trade_name,
      level_number,
      student_gender
    ]);
    
    if (students.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Nta mwana wabonetse mu makuru y\'ishuri. Reba neza amazina, umwuga n\'urwego.'
      });
    }
    
    const student = students[0];
    
    // Check if application already exists
    const [existing] = await connection.execute(`
      SELECT id, status FROM parent_student_links
      WHERE parent_id = ? AND student_id = ?
    `, [parentId, student.id]);
    
    if (existing.length > 0) {
      await connection.rollback();
      const status = existing[0].status;
      if (status === 'approved') {
        return res.json({ success: false, message: 'Umwana yarahurijwe nawe!' });
      } else if (status === 'pending') {
        return res.json({ success: false, message: 'Icyifuzo cyawe kiri mu gutegereza kwemezwa.' });
      } else if (status === 'rejected') {
        return res.json({ success: false, message: 'Icyifuzo cyawe cyanzwe. Vugana n\'ubuyobozi.' });
      }
    }
    
    // Calculate match confidence
    const matchConfidence = 95; // High confidence since we found exact match
    
    // Create application
    const [result] = await connection.execute(`
      INSERT INTO parent_student_links (
        parent_id, student_id, relationship_type, status, 
        match_confidence, additional_info, created_at
      ) VALUES (?, ?, ?, 'pending', ?, ?, NOW())
    `, [parentId, student.id, relationship_type, matchConfidence, additional_info]);
    
    const applicationId = result.insertId;
    
    // Send SMS to parent
    const parentMessage = `🎓 GARDEN TVET SCHOOL

Mwaramutse ${parent.first_name},

Icyifuzo cyo guhuza umwana:
👤 Amazina: ${student.first_name} ${student.last_name}
📚 Umwuga: ${student.trade_name}
📊 Urwego: Level ${student.level_number}
🔢 Code: ${student.student_code}

✅ Icyifuzo cyoherejwe neza!

Tegereza kwemezwa n'ubuyobozi (DOD).
Uzahabwa ubutumwa bwihuse igihe byemejwe.

📞 Ibibazo? Twandikire:
Tel: +250 788 123 456

Murakoze!
- Garden TVET School`;
    
    await smsService.sendUniversalMessage(parent.phone, parentMessage, 0, {
      type: 'parent_application_submitted',
      parentId,
      studentId: student.id,
      applicationId
    }).catch(err => console.error('SMS error:', err));
    
    // Notify DOD
    const [dodUsers] = await connection.execute(`
      SELECT id, phone FROM users 
      WHERE role IN ('dod', 'director_discipline') AND is_active = 1
      LIMIT 3
    `);
    
    for (const dod of dodUsers) {
      const dodMessage = `🔔 ICYIFUZO GISHYA CY'UMUBYEYI

Umubyeyi: ${parent.first_name} ${parent.last_name}
Tel: ${parent.phone}

Umwana: ${student.first_name} ${student.last_name}
Code: ${student.student_code}
Umwuga: ${student.trade_name} L${student.level_number}

Injira muri system urebe ibyifuzo.

- Garden TVET`;
      
      await smsService.sendUniversalMessage(dod.phone, dodMessage, 0, {
        type: 'dod_new_application',
        dodId: dod.id,
        applicationId
      }).catch(err => console.error('DOD SMS error:', err));
    }
    
    await connection.commit();
    
    res.json({
      success: true,
      message: 'Icyifuzo cyoherejwe neza! Tegereza kwemezwa.',
      application: {
        id: applicationId,
        student: {
          name: `${student.first_name} ${student.last_name}`,
          code: student.student_code,
          trade: student.trade_name,
          level: student.level_number
        },
        status: 'pending',
        match_confidence: matchConfidence
      }
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Submit application error:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// ============================================
// PARENT: Get my applications
// ============================================
router.get('/my-applications', authenticateToken, async (req, res) => {
  try {
    const parentId = req.user.userId || req.user.id;
    
    const [applications] = await pool.execute(`
      SELECT 
        psl.id,
        psl.relationship_type,
        psl.status,
        psl.match_confidence,
        psl.additional_info,
        psl.rejection_reason,
        psl.created_at,
        psl.verified_at,
        gss.id as student_id,
        gss.student_code,
        gss.first_name as student_first_name,
        gss.last_name as student_last_name,
        gss.trade_name,
        gss.level_number,
        gss.gender,
        gss.profile_image,
        u.first_name as approved_by_first,
        u.last_name as approved_by_last,
        u.role as approved_by_role
      FROM parent_student_links psl
      JOIN global_student_sheets gss ON psl.student_id = gss.id
      LEFT JOIN users u ON psl.verified_by = u.id
      WHERE psl.parent_id = ?
      ORDER BY psl.created_at DESC
    `, [parentId]);
    
    res.json({
      success: true,
      applications: applications.map(app => ({
        id: app.id,
        student: {
          id: app.student_id,
          code: app.student_code,
          first_name: app.student_first_name,
          last_name: app.student_last_name,
          full_name: `${app.student_first_name} ${app.student_last_name}`,
          trade: app.trade_name,
          level: app.level_number,
          gender: app.gender,
          profile_image: app.profile_image
        },
        relationship: app.relationship_type,
        status: app.status,
        match_confidence: app.match_confidence,
        additional_info: app.additional_info,
        rejection_reason: app.rejection_reason,
        submitted_at: app.created_at,
        approved_at: app.verified_at,
        approved_by: app.approved_by_first ? {
          name: `${app.approved_by_first} ${app.approved_by_last}`,
          role: app.approved_by_role
        } : null
      }))
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================
// PARENT: Get linked children with full data
// ============================================
router.get('/my-children', authenticateToken, async (req, res) => {
  try {
    const parentId = req.user.userId || req.user.id;
    
    const [children] = await pool.execute(`
      SELECT 
        psl.id as link_id,
        psl.relationship_type,
        gss.*,
        COALESCE(gss.conduct_score, 40) as conduct_score,
        COALESCE(gss.attendance_percentage, 0) as attendance_percentage,
        COALESCE(gss.gpa, 0) as gpa,
        COALESCE(gss.balance, 0) as balance
      FROM parent_student_links psl
      JOIN global_student_sheets gss ON psl.student_id = gss.id
      WHERE psl.parent_id = ? AND psl.status = 'approved'
      ORDER BY gss.first_name, gss.last_name
    `, [parentId]);
    
    // Get detailed data for each child
    const childrenWithDetails = await Promise.all(children.map(async (child) => {
      // Recent grades
      const [grades] = await pool.execute(`
        SELECT subject, marks, max_marks, grade, exam_type, created_at
        FROM grades
        WHERE student_id = ?
        ORDER BY created_at DESC
        LIMIT 5
      `, [child.id]);
      
      // Recent attendance
      const [attendance] = await pool.execute(`
        SELECT date, status, remarks
        FROM attendance
        WHERE student_id = ?
        ORDER BY date DESC
        LIMIT 10
      `, [child.id]);
      
      // Conduct records
      const [conduct] = await pool.execute(`
        SELECT incident_type, severity, description, points_deducted, created_at
        FROM student_conduct_records
        WHERE student_id = ? AND status = 'active'
        ORDER BY created_at DESC
        LIMIT 5
      `, [child.id]);
      
      // Fee payments
      const [payments] = await pool.execute(`
        SELECT amount_paid, payment_method, payment_date, receipt_number
        FROM fee_payments
        WHERE student_id = ?
        ORDER BY payment_date DESC
        LIMIT 5
      `, [child.id]);
      
      return {
        ...child,
        recent_grades: grades,
        recent_attendance: attendance,
        conduct_records: conduct,
        recent_payments: payments
      };
    }));
    
    res.json({
      success: true,
      children: childrenWithDetails
    });
  } catch (error) {
    console.error('Get children error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================
// PARENT: Get child detailed report
// ============================================
router.get('/child-report/:studentId', authenticateToken, async (req, res) => {
  try {
    const parentId = req.user.userId || req.user.id;
    const { studentId } = req.params;
    
    // Verify parent has access to this child
    const [access] = await pool.execute(`
      SELECT id FROM parent_student_links
      WHERE parent_id = ? AND student_id = ? AND status = 'approved'
    `, [parentId, studentId]);
    
    if (access.length === 0) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    
    // Get comprehensive student data
    const [student] = await pool.execute(
      'SELECT * FROM global_student_sheets WHERE id = ?',
      [studentId]
    );
    
    if (student.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    // Get all grades grouped by subject
    const [grades] = await pool.execute(`
      SELECT subject, AVG(marks) as avg_marks, COUNT(*) as total_exams,
             MAX(marks) as highest, MIN(marks) as lowest
      FROM grades
      WHERE student_id = ?
      GROUP BY subject
    `, [studentId]);
    
    // Get attendance statistics
    const [attendanceStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_days,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_days,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent_days,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late_days
      FROM attendance
      WHERE student_id = ?
    `, [studentId]);
    
    // Get conduct summary
    const [conductStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_incidents,
        SUM(points_deducted) as total_points_deducted,
        SUM(CASE WHEN severity = 'severe' THEN 1 ELSE 0 END) as severe_count,
        SUM(CASE WHEN severity = 'major' THEN 1 ELSE 0 END) as major_count
      FROM student_conduct_records
      WHERE student_id = ? AND status = 'active'
    `, [studentId]);
    
    // Get fee summary
    const [feeStats] = await pool.execute(`
      SELECT 
        SUM(amount_paid) as total_paid,
        COUNT(*) as payment_count
      FROM fee_payments
      WHERE student_id = ?
    `, [studentId]);
    
    res.json({
      success: true,
      student: student[0],
      academic: {
        grades: grades,
        gpa: student[0].gpa || 0
      },
      attendance: attendanceStats[0] || {},
      conduct: conductStats[0] || {},
      finance: {
        ...feeStats[0],
        balance: student[0].balance || 0
      }
    });
  } catch (error) {
    console.error('Get child report error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================
// PARENT: Request leave for child
// ============================================
router.post('/request-leave', authenticateToken, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    const parentId = req.user.userId || req.user.id;
    const { student_id, leave_type, start_date, end_date, reason } = req.body;
    
    // Verify parent has access
    const [access] = await connection.execute(`
      SELECT id FROM parent_student_links
      WHERE parent_id = ? AND student_id = ? AND status = 'approved'
    `, [parentId, student_id]);
    
    if (access.length === 0) {
      await connection.rollback();
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    
    // Create leave request
    const [result] = await connection.execute(`
      INSERT INTO leave_requests (
        student_id, requested_by, leave_type, start_date, end_date,
        reason, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'pending', NOW())
    `, [student_id, parentId, leave_type, start_date, end_date, reason]);
    
    await connection.commit();
    
    res.json({
      success: true,
      message: 'Leave request submitted successfully',
      request_id: result.insertId
    });
  } catch (error) {
    await connection.rollback();
    console.error('Request leave error:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// ============================================
// PARENT: Get notifications
// ============================================
router.get('/notifications', authenticateToken, async (req, res) => {
  try {
    const parentId = req.user.userId || req.user.id;
    const { limit = 20, offset = 0 } = req.query;
    
    const [notifications] = await pool.execute(`
      SELECT * FROM parent_notifications
      WHERE parent_id = ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `, [parentId, parseInt(limit), parseInt(offset)]);
    
    const [[{ unread_count }]] = await pool.execute(
      'SELECT COUNT(*) as unread_count FROM parent_notifications WHERE parent_id = ? AND is_read = 0',
      [parentId]
    );
    
    res.json({
      success: true,
      notifications,
      unread_count
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================
// PARENT: Mark notification as read
// ============================================
router.put('/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    const parentId = req.user.userId || req.user.id;
    const { id } = req.params;
    
    await pool.execute(`
      UPDATE parent_notifications
      SET is_read = 1, read_at = NOW()
      WHERE id = ? AND parent_id = ?
    `, [id, parentId]);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================
// PARENT: Send message to teacher/staff
// ============================================
router.post('/send-message', authenticateToken, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    const parentId = req.user.userId || req.user.id;
    const { recipient_id, student_id, subject, message_body } = req.body;
    
    // Verify parent has access to student
    const [access] = await connection.execute(`
      SELECT id FROM parent_student_links
      WHERE parent_id = ? AND student_id = ? AND status = 'approved'
    `, [parentId, student_id]);
    
    if (access.length === 0) {
      await connection.rollback();
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    
    // Create message
    const [result] = await connection.execute(`
      INSERT INTO messages (
        sender_id, recipient_id, student_id, subject, message_body,
        status, created_at
      ) VALUES (?, ?, ?, ?, ?, 'sent', NOW())
    `, [parentId, recipient_id, student_id, subject, message_body]);
    
    await connection.commit();
    
    res.json({
      success: true,
      message: 'Message sent successfully',
      message_id: result.insertId
    });
  } catch (error) {
    await connection.rollback();
    console.error('Send message error:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// ============================================
// PARENT: Get messages
// ============================================
router.get('/messages', authenticateToken, async (req, res) => {
  try {
    const parentId = req.user.userId || req.user.id;
    const { limit = 20, offset = 0 } = req.query;
    
    const [messages] = await pool.execute(`
      SELECT 
        m.*,
        sender.first_name as sender_first,
        sender.last_name as sender_last,
        sender.role as sender_role,
        recipient.first_name as recipient_first,
        recipient.last_name as recipient_last,
        gss.first_name as student_first,
        gss.last_name as student_last
      FROM messages m
      LEFT JOIN users sender ON m.sender_id = sender.id
      LEFT JOIN users recipient ON m.recipient_id = recipient.id
      LEFT JOIN global_student_sheets gss ON m.student_id = gss.id
      WHERE m.sender_id = ? OR m.recipient_id = ?
      ORDER BY m.created_at DESC
      LIMIT ? OFFSET ?
    `, [parentId, parentId, parseInt(limit), parseInt(offset)]);
    
    res.json({
      success: true,
      messages: messages.map(msg => ({
        ...msg,
        sender_name: `${msg.sender_first} ${msg.sender_last}`,
        recipient_name: `${msg.recipient_first} ${msg.recipient_last}`,
        student_name: msg.student_first ? `${msg.student_first} ${msg.student_last}` : null
      }))
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ success: false, message: error.message });
  }_last}`,
          role: app.approved_by_role
        } : null
      }))
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

});

// ============================================
// DOD: Get all pending applications
// ============================================
router.get('/dod/pending-applications', authenticateToken, async (req, res) => {
  try {
    const { status = 'pending', limit = 50, offset = 0 } = req.query;
    
    const [applications] = await pool.execute(`
      SELECT 
        psl.id,
        psl.relationship_type,
        psl.status,
        psl.match_confidence,
        psl.additional_info,
        psl.rejection_reason,
        psl.created_at,
        psl.verified_at,
        p.id as parent_id,
        p.first_name as parent_first_name,
        p.last_name as parent_last_name,
        p.phone as parent_phone,
        p.email as parent_email,
        gss.id as student_id,
        gss.student_code,
        gss.first_name as student_first_name,
        gss.last_name as student_last_name,
        gss.trade_name,
        gss.level_number,
        gss.gender,
        gss.profile_image,
        gss.conduct_score,
        gss.attendance_percentage,
        u.first_name as approved_by_first,
        u.last_name as approved_by_last
      FROM parent_student_links psl
      JOIN users p ON psl.parent_id = p.id
      JOIN global_student_sheets gss ON psl.student_id = gss.id
      LEFT JOIN users u ON psl.verified_by = u.id
      WHERE psl.status = ?
      ORDER BY psl.created_at DESC
      LIMIT ? OFFSET ?
    `, [status, parseInt(limit), parseInt(offset)]);
    
    // Get total count
    const [[{ total }]] = await pool.execute(
      'SELECT COUNT(*) as total FROM parent_student_links WHERE status = ?',
      [status]
    );
    
    res.json({
      success: true,
      applications: applications.map(app => ({
        id: app.id,
        parent: {
          id: app.parent_id,
          first_name: app.parent_first_name,
          last_name: app.parent_last_name,
          full_name: `${app.parent_first_name} ${app.parent_last_name}`,
          phone: app.parent_phone,
          email: app.parent_email
        },
        student: {
          id: app.student_id,
          code: app.student_code,
          first_name: app.student_first_name,
          last_name: app.student_last_name,
          full_name: `${app.student_first_name} ${app.student_last_name}`,
          trade: app.trade_name,
          level: app.level_number,
          gender: app.gender,
          profile_image: app.profile_image,
          conduct_score: app.conduct_score,
          attendance: app.attendance_percentage
        },
        relationship: app.relationship_type,
        status: app.status,
        match_confidence: app.match_confidence,
        additional_info: app.additional_info,
        rejection_reason: app.rejection_reason,
        submitted_at: app.created_at,
        approved_at: app.verified_at,
        approved_by: app.approved_by_first ? `${app.approved_by_first} ${app.approved_by_last}` : null
      })),
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get pending applications error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================
// DOD: Approve application
// ============================================
router.post('/dod/approve/:applicationId', authenticateToken, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    const { applicationId } = req.params;
    const dodId = req.user.userId || req.user.id;
    const { notes } = req.body;
    
    // Get application details
    const [applications] = await connection.execute(`
      SELECT 
        psl.*,
        p.first_name as parent_first_name,
        p.last_name as parent_last_name,
        p.phone as parent_phone,
        gss.first_name as student_first_name,
        gss.last_name as student_last_name,
        gss.student_code,
        gss.trade_name,
        gss.level_number
      FROM parent_student_links psl
      JOIN users p ON psl.parent_id = p.id
      JOIN global_student_sheets gss ON psl.student_id = gss.id
      WHERE psl.id = ?
    `, [applicationId]);
    
    if (applications.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    
    const app = applications[0];
    
    if (app.status !== 'pending') {
      await connection.rollback();
      return res.json({ success: false, message: 'Application already processed' });
    }
    
    // Approve application
    await connection.execute(`
      UPDATE parent_student_links
      SET status = 'approved',
          verified_by = ?,
          verified_at = NOW(),
          approval_notes = ?
      WHERE id = ?
    `, [dodId, notes, applicationId]);
    
    // Send SMS to parent
    const approvalMessage = `🎉 ICYIFUZO CYEMEJWE!

Mwaramutse ${app.parent_first_name},

Icyifuzo cyo guhuza umwana cyemejwe!

👤 Umwana: ${app.student_first_name} ${app.student_last_name}
🔢 Code: ${app.student_code}
📚 ${app.trade_name} - Level ${app.level_number}

✅ Ubu ushobora:
• Kureba amanota
• Gukurikirana kwitabira
• Kubona imyitwarire
• Kwishyura amafaranga
• Gusaba uruhushya

Injira muri system urebe amakuru y'umwana wawe.

📞 Ibibazo? Twandikire:
Tel: +250 788 123 456

Murakoze guhitamo Garden TVET!
- Garden TVET School`;
    
    await smsService.sendUniversalMessage(app.parent_phone, approvalMessage, 0, {
      type: 'parent_application_approved',
      parentId: app.parent_id,
      studentId: app.student_id,
      applicationId
    }).catch(err => console.error('SMS error:', err));
    
    await connection.commit();
    
    res.json({
      success: true,
      message: 'Application approved successfully',
      application: {
        id: applicationId,
        status: 'approved',
        parent: `${app.parent_first_name} ${app.parent_last_name}`,
        student: `${app.student_first_name} ${app.student_last_name}`
      }
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Approve application error:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// ============================================
// DOD: Reject application
// ============================================
router.post('/dod/reject/:applicationId', authenticateToken, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    const { applicationId } = req.params;
    const dodId = req.user.userId || req.user.id;
    const { rejection_reason } = req.body;
    
    if (!rejection_reason) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Rejection reason required' });
    }
    
    // Get application details
    const [applications] = await connection.execute(`
      SELECT 
        psl.*,
        p.first_name as parent_first_name,
        p.last_name as parent_last_name,
        p.phone as parent_phone,
        gss.first_name as student_first_name,
        gss.last_name as student_last_name
      FROM parent_student_links psl
      JOIN users p ON psl.parent_id = p.id
      JOIN global_student_sheets gss ON psl.student_id = gss.id
      WHERE psl.id = ?
    `, [applicationId]);
    
    if (applications.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    
    const app = applications[0];
    
    // Reject application
    await connection.execute(`
      UPDATE parent_student_links
      SET status = 'rejected',
          verified_by = ?,
          verified_at = NOW(),
          rejection_reason = ?
      WHERE id = ?
    `, [dodId, rejection_reason, applicationId]);
    
    // Send SMS to parent
    const rejectionMessage = `❌ ICYIFUZO CYANZWE

Mwaramutse ${app.parent_first_name},

Icyifuzo cyo guhuza umwana ${app.student_first_name} ${app.student_last_name} cyanzwe.

Impamvu: ${rejection_reason}

Ushobora:
• Kongera ukohereze icyifuzo gishya
• Vugana n'ubuyobozi

📞 Twandikire:
Tel: +250 788 123 456
Email: info@gardentvet.rw

Murakoze!
- Garden TVET School`;
    
    await smsService.sendUniversalMessage(app.parent_phone, rejectionMessage, 0, {
      type: 'parent_application_rejected',
      parentId: app.parent_id,
      studentId: app.student_id,
      applicationId
    }).catch(err => console.error('SMS error:', err));
    
    await connection.commit();
    
    res.json({
      success: true,
      message: 'Application rejected',
      application: {
        id: applicationId,
        status: 'rejected',
        rejection_reason
      }
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Reject application error:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// ============================================
// DOD: Manual link (bypass application)
// ============================================
router.post('/dod/manual-link', authenticateToken, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    const dodId = req.user.userId || req.user.id;
    const { parent_phone, student_id, relationship_type } = req.body;
    
    // Get parent
    const [parents] = await connection.execute(
      'SELECT id, first_name, last_name, phone FROM users WHERE phone = ? AND role = "parent"',
      [parent_phone]
    );
    
    if (parents.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Parent not found' });
    }
    
    const parent = parents[0];
    
    // Get student
    const [students] = await connection.execute(
      'SELECT id, student_code, first_name, last_name, trade_name, level_number FROM global_student_sheets WHERE id = ?',
      [student_id]
    );
    
    if (students.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    const student = students[0];
    
    // Check existing link
    const [existing] = await connection.execute(
      'SELECT id, status FROM parent_student_links WHERE parent_id = ? AND student_id = ?',
      [parent.id, student_id]
    );
    
    if (existing.length > 0 && existing[0].status === 'approved') {
      await connection.rollback();
      return res.json({ success: false, message: 'Link already exists' });
    }
    
    // Create or update link
    if (existing.length > 0) {
      await connection.execute(`
        UPDATE parent_student_links
        SET status = 'approved',
            verified_by = ?,
            verified_at = NOW(),
            relationship_type = ?
        WHERE id = ?
      `, [dodId, relationship_type, existing[0].id]);
    } else {
      await connection.execute(`
        INSERT INTO parent_student_links (
          parent_id, student_id, relationship_type, status,
          match_confidence, verified_by, verified_at, created_at
        ) VALUES (?, ?, ?, 'approved', 100, ?, NOW(), NOW())
      `, [parent.id, student_id, relationship_type, dodId]);
    }
    
    // Send SMS
    const linkMessage = `✅ UMWANA YAHURIJWE NAWE!

Mwaramutse ${parent.first_name},

Umwana ${student.first_name} ${student.last_name} yahurijwe nawe n'ubuyobozi.

🔢 Code: ${student.student_code}
📚 ${student.trade_name} - Level ${student.level_number}

Injira muri system urebe amakuru yose!

- Garden TVET School`;
    
    await smsService.sendUniversalMessage(parent.phone, linkMessage, 0, {
      type: 'parent_manual_link',
      parentId: parent.id,
      studentId: student_id,
      dodId
    }).catch(err => console.error('SMS error:', err));
    
    await connection.commit();
    
    res.json({
      success: true,
      message: 'Parent linked successfully',
      link: {
        parent: `${parent.first_name} ${parent.last_name}`,
        student: `${student.first_name} ${student.last_name}`,
        relationship: relationship_type
      }
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Manual link error:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// ============================================
// Get available trades and levels
// ============================================
router.get('/trades-levels', async (req, res) => {
  try {
    const [trades] = await pool.execute(`
      SELECT DISTINCT trade_name, trade_code
      FROM global_student_sheets
      WHERE status = 'active' AND trade_name IS NOT NULL
      ORDER BY trade_name
    `);
    
    const [levels] = await pool.execute(`
      SELECT DISTINCT level_number
      FROM global_student_sheets
      WHERE status = 'active' AND level_number IS NOT NULL
      ORDER BY level_number
    `);
    
    res.json({
      success: true,
      trades: trades.map(t => ({ name: t.trade_name, code: t.trade_code })),
      levels: levels.map(l => l.level_number)
    });
  } catch (error) {
    console.error('Get trades/levels error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================
// DOD: Get statistics
// ============================================
router.get('/dod/statistics', authenticateToken, async (req, res) => {
  try {
    const [[pending]] = await pool.execute(
      'SELECT COUNT(*) as count FROM parent_student_links WHERE status = "pending"'
    );
    
    const [[approved]] = await pool.execute(
      'SELECT COUNT(*) as count FROM parent_student_links WHERE status = "approved"'
    );
    
    const [[rejected]] = await pool.execute(
      'SELECT COUNT(*) as count FROM parent_student_links WHERE status = "rejected"'
    );
    
    const [[today]] = await pool.execute(
      'SELECT COUNT(*) as count FROM parent_student_links WHERE DATE(created_at) = CURDATE()'
    );
    
    res.json({
      success: true,
      statistics: {
        pending: pending.count,
        approved: approved.count,
        rejected: rejected.count,
        today: today.count,
        total: pending.count + approved.count + rejected.count
      }
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
