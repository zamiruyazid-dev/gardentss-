const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const smsService = require('../services/smsService');

// Submit parent linking application
router.post('/submit-application', async (req, res) => {
  try {
    const {
      parent_name,
      parent_phone,
      parent_email,
      relationship,
      child_first_name,
      child_last_name,
      child_gender,
      child_trade_code,
      child_level_number
    } = req.body;

    // Validate required fields
    if (!parent_name || !parent_phone || !child_first_name || !child_last_name || !child_trade_code || !child_level_number) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided' });
    }

    // Generate application code
    const applicationCode = `APP-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Search for matching student
    const [students] = await db.query(
      `SELECT id, student_code, first_name, last_name, trade_code, level_number 
       FROM global_student_sheets 
       WHERE first_name = ? AND last_name = ? AND trade_code = ? AND level_number = ?`,
      [child_first_name, child_last_name, child_trade_code, child_level_number]
    );

    const matchedStudent = students.length > 0 ? students[0] : null;

    // Insert application
    const [result] = await db.query(
      `INSERT INTO parent_child_linking_applications 
       (application_code, parent_name, parent_phone, parent_email, relationship,
        child_first_name, child_last_name, child_gender, child_trade_code, child_level_number,
        matched_student_id, matched_student_code, matched_student_name, status, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW())`,
      [
        applicationCode,
        parent_name,
        parent_phone,
        parent_email || null,
        relationship || 'parent',
        child_first_name,
        child_last_name,
        child_gender,
        child_trade_code,
        child_level_number,
        matchedStudent ? matchedStudent.id : null,
        matchedStudent ? matchedStudent.student_code : null,
        matchedStudent ? `${matchedStudent.first_name} ${matchedStudent.last_name}` : null
      ]
    );

    // Send SMS notification to parent
    const smsMessage = `🎓 GARDEN TVET SCHOOL\n\nMwaramutse ${parent_name},\n\nIcyifuzo cyanyu cyo guhuza umwana ${child_first_name} ${child_last_name} (${child_trade_code} Level ${child_level_number}) cyakiriwe neza!\n\n📋 Kode yawe: ${applicationCode}\n\n⏳ Icyifuzo kizasuzumwa mu masaha 24-48.\n\n📱 Uzahabwa SMS iyo cyasuzumwe.\n\nMurakoze!\n- Garden TVET School`;

    try {
      await smsService.sendSMS(parent_phone, smsMessage);
    } catch (smsError) {
      console.error('SMS sending failed:', smsError);
    }

    res.json({
      success: true,
      message: 'Application submitted successfully',
      application_code: applicationCode,
      application_id: result.insertId,
      matched: matchedStudent !== null
    });
  } catch (error) {
    console.error('Submit application error:', error);
    res.status(500).json({ success: false, message: 'Failed to submit application', error: error.message });
  }
});

// Get all applications (DOD)
router.get('/all-applications', authenticateToken, async (req, res) => {
  try {
    const [applications] = await db.query(
      `SELECT 
        a.*,
        CONCAT(a.parent_name) as parent_full_name,
        CONCAT(a.child_first_name, ' ', a.child_last_name) as child_full_name,
        u.first_name as reviewed_by_name
       FROM parent_child_linking_applications a
       LEFT JOIN users u ON a.reviewed_by = u.id
       ORDER BY 
         CASE a.status 
           WHEN 'pending' THEN 1 
           WHEN 'approved' THEN 2 
           WHEN 'rejected' THEN 3 
         END,
         a.submitted_at DESC`
    );

    res.json({ success: true, applications });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch applications', error: error.message });
  }
});

// Approve application
router.post('/approve/:id', authenticateToken, async (req, res) => {
  try {
    const applicationId = req.params.id;
    const reviewerId = req.user.id;

    // Get application details
    const [applications] = await db.query(
      'SELECT * FROM parent_child_linking_applications WHERE id = ?',
      [applicationId]
    );

    if (applications.length === 0) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const application = applications[0];

    if (!application.matched_student_id) {
      return res.status(400).json({ success: false, message: 'No matching student found' });
    }

    // Check if parent account exists
    let parentId;
    const [existingParents] = await db.query(
      'SELECT id FROM parents WHERE phone = ?',
      [application.parent_phone]
    );

    if (existingParents.length > 0) {
      parentId = existingParents[0].id;
    } else {
      // Create parent account
      const [parentResult] = await db.query(
        `INSERT INTO parents (name, phone, email, relationship, created_at)
         VALUES (?, ?, ?, ?, NOW())`,
        [application.parent_name, application.parent_phone, application.parent_email, application.relationship]
      );
      parentId = parentResult.insertId;
    }

    // Link parent to student
    await db.query(
      `INSERT INTO parent_student_links (parent_id, student_id, relationship, linked_at, linked_by)
       VALUES (?, ?, ?, NOW(), ?)
       ON DUPLICATE KEY UPDATE relationship = VALUES(relationship)`,
      [parentId, application.matched_student_id, application.relationship, reviewerId]
    );

    // Update application status
    await db.query(
      `UPDATE parent_child_linking_applications 
       SET status = 'approved', reviewed_by = ?, reviewed_at = NOW()
       WHERE id = ?`,
      [reviewerId, applicationId]
    );

    // Send approval SMS
    const smsMessage = `🎓 MURAKAZA NEZA KURI GARDEN TVET SCHOOL! 🎓\n\nMwaramutse ${application.parent_name},\n\nIcyifuzo cyanyu cyo guhuza umwana ${application.child_first_name} ${application.child_last_name} cyemejwe!\n\n✅ AMAKURU Y'UMWANA:\n- Amazina: ${application.child_first_name} ${application.child_last_name}\n- Urwego: Level ${application.child_level_number}\n- Umwuga: ${application.child_trade_code}\n\n📱 IBYIZA BY'IKORANABUHANGA:\n✓ Amanota n'ibisubizo by'umwana\n✓ Kwitabira amasomo (attendance)\n✓ Imyitwarire (40/40 conduct system)\n✓ Amafaranga n'ibiciro\n✓ Ubutumwa bw'abarimu\n\nMurakoze!\n- Garden TVET School`;

    try {
      await smsService.sendSMS(application.parent_phone, smsMessage);
    } catch (smsError) {
      console.error('SMS sending failed:', smsError);
    }

    res.json({ success: true, message: 'Application approved and parent linked successfully' });
  } catch (error) {
    console.error('Approve application error:', error);
    res.status(500).json({ success: false, message: 'Failed to approve application', error: error.message });
  }
});

// Reject application
router.post('/reject/:id', authenticateToken, async (req, res) => {
  try {
    const applicationId = req.params.id;
    const reviewerId = req.user.id;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({ success: false, message: 'Rejection reason is required' });
    }

    // Get application details
    const [applications] = await db.query(
      'SELECT * FROM parent_child_linking_applications WHERE id = ?',
      [applicationId]
    );

    if (applications.length === 0) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const application = applications[0];

    // Update application status
    await db.query(
      `UPDATE parent_child_linking_applications 
       SET status = 'rejected', rejection_reason = ?, reviewed_by = ?, reviewed_at = NOW()
       WHERE id = ?`,
      [reason, reviewerId, applicationId]
    );

    // Send rejection SMS
    const smsMessage = `🎓 GARDEN TVET SCHOOL\n\nMwaramutse ${application.parent_name},\n\nTwababwiye ko icyifuzo cyanyu cyo guhuza umwana ${application.child_first_name} ${application.child_last_name} kidashoboka.\n\n❌ IMPAMVU:\n${reason}\n\n📞 Kugira ngo usobanukirwe neza, hamagara ishuri.\n\nMurakoze!\n- Garden TVET School`;

    try {
      await smsService.sendSMS(application.parent_phone, smsMessage);
    } catch (smsError) {
      console.error('SMS sending failed:', smsError);
    }

    res.json({ success: true, message: 'Application rejected successfully' });
  } catch (error) {
    console.error('Reject application error:', error);
    res.status(500).json({ success: false, message: 'Failed to reject application', error: error.message });
  }
});

// Delete application
router.delete('/delete/:id', authenticateToken, async (req, res) => {
  try {
    const applicationId = req.params.id;

    await db.query('DELETE FROM parent_child_linking_applications WHERE id = ?', [applicationId]);

    res.json({ success: true, message: 'Application deleted successfully' });
  } catch (error) {
    console.error('Delete application error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete application', error: error.message });
  }
});

// Get application by code (for parents to check status)
router.get('/check-status/:code', async (req, res) => {
  try {
    const applicationCode = req.params.code;

    const [applications] = await db.query(
      `SELECT 
        application_code, status, submitted_at, reviewed_at, rejection_reason,
        parent_name, child_first_name, child_last_name, child_trade_code, child_level_number
       FROM parent_child_linking_applications 
       WHERE application_code = ?`,
      [applicationCode]
    );

    if (applications.length === 0) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.json({ success: true, application: applications[0] });
  } catch (error) {
    console.error('Check status error:', error);
    res.status(500).json({ success: false, message: 'Failed to check status', error: error.message });
  }
});

module.exports = router;
