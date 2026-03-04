const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { notifyLeaveApproved, notifyLeaveRejected } = require('../middleware/parentNotificationSystem');

// Approve leave and notify parents
router.post('/approve-leave/:leaveId', authenticateToken, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    const staffId = req.user.userId || req.user.id;
    const { leaveId } = req.params;
    const { notes } = req.body;
    
    // Get staff info
    const [staff] = await connection.execute(
      'SELECT first_name, last_name, role FROM users WHERE id = ?',
      [staffId]
    );
    
    if (staff.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Staff not found' });
    }
    
    // Get leave request
    const [leaves] = await connection.execute(`
      SELECT lr.*, gss.first_name, gss.last_name, gss.student_code
      FROM leave_requests lr
      JOIN global_student_sheets gss ON lr.student_id = gss.id
      WHERE lr.id = ?
    `, [leaveId]);
    
    if (leaves.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }
    
    const leave = leaves[0];
    
    if (leave.status !== 'pending') {
      await connection.rollback();
      return res.json({ success: false, message: 'Leave already processed' });
    }
    
    // Calculate days
    const startDate = new Date(leave.start_date);
    const endDate = new Date(leave.end_date);
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    
    // Approve leave
    await connection.execute(`
      UPDATE leave_requests
      SET status = 'approved',
          approved_by = ?,
          approved_at = NOW(),
          approval_notes = ?
      WHERE id = ?
    `, [staffId, notes, leaveId]);
    
    await connection.commit();
    
    // Notify parents
    const leaveData = {
      leave_type: leave.leave_type,
      start_date: leave.start_date,
      end_date: leave.end_date,
      days,
      reason: leave.reason,
      approved_by_name: `${staff[0].first_name} ${staff[0].last_name} (${staff[0].role})`
    };
    
    const notificationResult = await notifyLeaveApproved(leave.student_id, leaveData, staffId);
    
    res.json({
      success: true,
      message: 'Leave approved and parents notified',
      leave_id: leaveId,
      parents_notified: notificationResult.parents_notified || 0
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Approve leave error:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// Reject leave and notify parents
router.post('/reject-leave/:leaveId', authenticateToken, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    const staffId = req.user.userId || req.user.id;
    const { leaveId } = req.params;
    const { rejection_reason } = req.body;
    
    if (!rejection_reason) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Rejection reason required' });
    }
    
    // Get staff info
    const [staff] = await connection.execute(
      'SELECT first_name, last_name, role FROM users WHERE id = ?',
      [staffId]
    );
    
    if (staff.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Staff not found' });
    }
    
    // Get leave request
    const [leaves] = await connection.execute(`
      SELECT lr.*, gss.first_name, gss.last_name, gss.student_code
      FROM leave_requests lr
      JOIN global_student_sheets gss ON lr.student_id = gss.id
      WHERE lr.id = ?
    `, [leaveId]);
    
    if (leaves.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }
    
    const leave = leaves[0];
    
    if (leave.status !== 'pending') {
      await connection.rollback();
      return res.json({ success: false, message: 'Leave already processed' });
    }
    
    // Reject leave
    await connection.execute(`
      UPDATE leave_requests
      SET status = 'rejected',
          rejected_by = ?,
          rejected_at = NOW(),
          rejection_reason = ?
      WHERE id = ?
    `, [staffId, rejection_reason, leaveId]);
    
    await connection.commit();
    
    // Notify parents
    const leaveData = {
      leave_type: leave.leave_type,
      start_date: leave.start_date,
      end_date: leave.end_date,
      reason: leave.reason,
      rejection_reason,
      rejected_by_name: `${staff[0].first_name} ${staff[0].last_name} (${staff[0].role})`
    };
    
    const notificationResult = await notifyLeaveRejected(leave.student_id, leaveData, staffId);
    
    res.json({
      success: true,
      message: 'Leave rejected and parents notified',
      leave_id: leaveId,
      parents_notified: notificationResult.parents_notified || 0
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Reject leave error:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// Get leave requests
router.get('/leave-requests', authenticateToken, async (req, res) => {
  try {
    const { status = 'all', limit = 50, offset = 0 } = req.query;
    
    let whereClause = '';
    const params = [];
    
    if (status !== 'all') {
      whereClause = 'WHERE lr.status = ?';
      params.push(status);
    }
    
    const [requests] = await pool.execute(`
      SELECT 
        lr.*,
        gss.student_code,
        gss.first_name as student_first_name,
        gss.last_name as student_last_name,
        gss.trade_name,
        gss.level_number,
        approver.first_name as approved_by_first,
        approver.last_name as approved_by_last,
        rejecter.first_name as rejected_by_first,
        rejecter.last_name as rejected_by_last
      FROM leave_requests lr
      JOIN global_student_sheets gss ON lr.student_id = gss.id
      LEFT JOIN users approver ON lr.approved_by = approver.id
      LEFT JOIN users rejecter ON lr.rejected_by = rejecter.id
      ${whereClause}
      ORDER BY lr.created_at DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit), parseInt(offset)]);
    
    res.json({
      success: true,
      requests: requests.map(r => ({
        ...r,
        student_name: `${r.student_first_name} ${r.student_last_name}`,
        approved_by_name: r.approved_by_first ? `${r.approved_by_first} ${r.approved_by_last}` : null,
        rejected_by_name: r.rejected_by_first ? `${r.rejected_by_first} ${r.rejected_by_last}` : null
      }))
    });
  } catch (error) {
    console.error('Get leave requests error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
