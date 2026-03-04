/**
 * AUTOMATIC PARENT NOTIFICATION MIDDLEWARE
 * Sends messages to parent's registered account when:
 * - Conduct is removed
 * - Leave is approved/rejected
 * - Grades are posted
 * - Fees are due
 * - Attendance issues
 */

const { pool } = require('../config/database');
const smsService = require('../services/smsService');

/**
 * Send notification to all linked parents of a student
 */
async function notifyParents(studentId, notification) {
  try {
    // Get all linked parents
    const [parents] = await pool.execute(`
      SELECT DISTINCT
        u.id as parent_id,
        u.first_name,
        u.last_name,
        u.phone,
        u.email,
        psl.relationship_type,
        gss.first_name as student_first_name,
        gss.last_name as student_last_name,
        gss.student_code,
        gss.trade_name,
        gss.level_number
      FROM parent_student_links psl
      JOIN users u ON psl.parent_id = u.id
      JOIN global_student_sheets gss ON psl.student_id = gss.id
      WHERE psl.student_id = ? AND psl.status = 'approved' AND u.is_active = 1
    `, [studentId]);

    if (parents.length === 0) {
      console.log(`No parents found for student ${studentId}`);
      return { success: false, message: 'No parents linked' };
    }

    const results = [];

    for (const parent of parents) {
      // Create message in database
      const [messageResult] = await pool.execute(`
        INSERT INTO messages (
          sender_id, recipient_id, student_id, subject, message_body,
          category, urgency, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'sent', NOW())
      `, [
        notification.sender_id || 1, // System or staff ID
        parent.parent_id,
        studentId,
        notification.subject,
        notification.message,
        notification.category || 'general',
        notification.urgency || 'normal'
      ]);

      // Create notification
      await pool.execute(`
        INSERT INTO parent_notifications (
          parent_id, student_id, title, message, category, urgency, is_read, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, 0, NOW())
      `, [
        parent.parent_id,
        studentId,
        notification.subject,
        notification.message,
        notification.category || 'general',
        notification.urgency || 'normal'
      ]);

      // Send SMS
      const smsMessage = `🎓 GARDEN TVET SCHOOL

Mwaramutse ${parent.first_name},

${notification.sms_message || notification.message}

Umwana: ${parent.student_first_name} ${parent.student_last_name}
Code: ${parent.student_code}
${parent.trade_name} - Level ${parent.level_number}

Injira muri system urebe ibisobanuro byuzuye.

📞 Ibibazo? Twandikire:
Tel: +250 788 123 456

- Garden TVET School`;

      await smsService.sendUniversalMessage(parent.phone, smsMessage, 0, {
        type: notification.type || 'parent_notification',
        parentId: parent.parent_id,
        studentId,
        messageId: messageResult.insertId
      }).catch(err => console.error('SMS error:', err));

      results.push({
        parent_id: parent.parent_id,
        parent_name: `${parent.first_name} ${parent.last_name}`,
        phone: parent.phone,
        message_id: messageResult.insertId,
        success: true
      });
    }

    return {
      success: true,
      parents_notified: results.length,
      results
    };
  } catch (error) {
    console.error('Notify parents error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Notify parents when conduct is removed
 */
async function notifyConductRemoved(studentId, conductData, removedBy) {
  const notification = {
    sender_id: removedBy,
    subject: 'Imyitwarire Yakuweho',
    message: `Umwana wawe yakuweho amanota y'imyitwarire.

Icyaha: ${conductData.incident_type}
Amanota yakuweho: ${conductData.points_deducted}/40
Amanota asigaye: ${conductData.remaining_score}/40
Impamvu: ${conductData.description}

Byakozwe na: ${conductData.removed_by_name}
Itariki: ${new Date().toLocaleString('rw-RW')}`,
    sms_message: `⚠️ IMYITWARIRE YAKUWEHO

Icyaha: ${conductData.incident_type}
Amanota: -${conductData.points_deducted} pts
Asigaye: ${conductData.remaining_score}/40

Impamvu: ${conductData.description}`,
    category: 'conduct',
    urgency: 'high',
    type: 'conduct_removed'
  };

  return await notifyParents(studentId, notification);
}

/**
 * Notify parents when leave is approved
 */
async function notifyLeaveApproved(studentId, leaveData, approvedBy) {
  const notification = {
    sender_id: approvedBy,
    subject: 'Uruhushya Rwemejwe',
    message: `Uruhushya rw'umwana wawe rwemejwe.

Ubwoko: ${leaveData.leave_type}
Kuva: ${new Date(leaveData.start_date).toLocaleDateString('rw-RW')}
Kugeza: ${new Date(leaveData.end_date).toLocaleDateString('rw-RW')}
Iminsi: ${leaveData.days} days

Impamvu: ${leaveData.reason}

Byemejwe na: ${leaveData.approved_by_name}
Itariki: ${new Date().toLocaleString('rw-RW')}`,
    sms_message: `✅ URUHUSHYA RWEMEJWE

${leaveData.leave_type}
${new Date(leaveData.start_date).toLocaleDateString('rw-RW')} - ${new Date(leaveData.end_date).toLocaleDateString('rw-RW')}
Iminsi: ${leaveData.days}`,
    category: 'leave',
    urgency: 'normal',
    type: 'leave_approved'
  };

  return await notifyParents(studentId, notification);
}

/**
 * Notify parents when leave is rejected
 */
async function notifyLeaveRejected(studentId, leaveData, rejectedBy) {
  const notification = {
    sender_id: rejectedBy,
    subject: 'Uruhushya Rwanzwe',
    message: `Uruhushya rw'umwana wawe rwanzwe.

Ubwoko: ${leaveData.leave_type}
Kuva: ${new Date(leaveData.start_date).toLocaleDateString('rw-RW')}
Kugeza: ${new Date(leaveData.end_date).toLocaleDateString('rw-RW')}

Impamvu yo kwanga: ${leaveData.rejection_reason}

Byanzwe na: ${leaveData.rejected_by_name}
Itariki: ${new Date().toLocaleString('rw-RW')}`,
    sms_message: `❌ URUHUSHYA RWANZWE

Impamvu: ${leaveData.rejection_reason}

Ushobora kongera usabe cyangwa uvugane n'ubuyobozi.`,
    category: 'leave',
    urgency: 'normal',
    type: 'leave_rejected'
  };

  return await notifyParents(studentId, notification);
}

/**
 * Notify parents when grades are posted
 */
async function notifyGradesPosted(studentId, gradeData, postedBy) {
  const notification = {
    sender_id: postedBy,
    subject: 'Amanota Mashya',
    message: `Amanota mashya y'umwana wawe yashyizwe.

Icyiciro: ${gradeData.subject}
Amanota: ${gradeData.marks}/${gradeData.max_marks} (${gradeData.percentage}%)
Ipime: ${gradeData.grade}
Ubwoko bw'ikizamini: ${gradeData.exam_type}

Yashyizwe na: ${gradeData.teacher_name}
Itariki: ${new Date().toLocaleString('rw-RW')}`,
    sms_message: `📊 AMANOTA MASHYA

${gradeData.subject}: ${gradeData.marks}/${gradeData.max_marks}
Ipime: ${gradeData.grade} (${gradeData.percentage}%)`,
    category: 'academic',
    urgency: 'normal',
    type: 'grades_posted'
  };

  return await notifyParents(studentId, notification);
}

/**
 * Notify parents about attendance issues
 */
async function notifyAttendanceIssue(studentId, attendanceData) {
  const notification = {
    sender_id: 1,
    subject: 'Ikibazo cy\'Kwitabira Amasomo',
    message: `Umwana wawe afite ikibazo cy'kwitabira amasomo.

Itariki: ${new Date(attendanceData.date).toLocaleDateString('rw-RW')}
Uko byagenze: ${attendanceData.status === 'absent' ? 'Ntiyitabye' : 'Yatinze'}
Impamvu: ${attendanceData.reason || 'Nta mpamvu yatanzwe'}

Iminsi yose: ${attendanceData.total_days}
Yitabye: ${attendanceData.present_days}
Ntiyitabye: ${attendanceData.absent_days}
Yatinze: ${attendanceData.late_days}

Ikigereranyo: ${attendanceData.attendance_percentage}%`,
    sms_message: `⚠️ KWITABIRA AMASOMO

${new Date(attendanceData.date).toLocaleDateString('rw-RW')}: ${attendanceData.status === 'absent' ? 'Ntiyitabye' : 'Yatinze'}

Ikigereranyo: ${attendanceData.attendance_percentage}%`,
    category: 'attendance',
    urgency: 'high',
    type: 'attendance_issue'
  };

  return await notifyParents(studentId, notification);
}

/**
 * Notify parents about fee payment due
 */
async function notifyFeesDue(studentId, feeData) {
  const notification = {
    sender_id: 1,
    subject: 'Amafaranga Akenewe',
    message: `Amafaranga y'umwana wawe akenewe.

Ideni: ${feeData.balance} RWF
Yishyuwe: ${feeData.paid} RWF
Yose hamwe: ${feeData.total} RWF

Itariki yo kwishyura: ${new Date(feeData.due_date).toLocaleDateString('rw-RW')}

Ushobora kwishyura ukoresheje:
- GT Bank Rwanda
- Bank of Kigali (BPR)
- Equity Bank Rwanda
- MTN Mobile Money
- Airtel Money

Injira muri system ukore kwishyura.`,
    sms_message: `💰 AMAFARANGA AKENEWE

Ideni: ${feeData.balance} RWF
Itariki: ${new Date(feeData.due_date).toLocaleDateString('rw-RW')}

Injira muri system ukore kwishyura.`,
    category: 'finance',
    urgency: 'high',
    type: 'fees_due'
  };

  return await notifyParents(studentId, notification);
}

/**
 * Notify parents about assignment submission
 */
async function notifyAssignmentDue(studentId, assignmentData) {
  const notification = {
    sender_id: assignmentData.teacher_id,
    subject: 'Igikorwa Gishya',
    message: `Umwana wawe afite igikorwa gishya.

Icyiciro: ${assignmentData.subject}
Umutwe: ${assignmentData.title}
Ibisobanuro: ${assignmentData.description}

Itariki yo gutanga: ${new Date(assignmentData.due_date).toLocaleString('rw-RW')}

Yatanzwe na: ${assignmentData.teacher_name}`,
    sms_message: `📝 IGIKORWA GISHYA

${assignmentData.subject}: ${assignmentData.title}
Itariki: ${new Date(assignmentData.due_date).toLocaleDateString('rw-RW')}`,
    category: 'academic',
    urgency: 'normal',
    type: 'assignment_due'
  };

  return await notifyParents(studentId, notification);
}

module.exports = {
  notifyParents,
  notifyConductRemoved,
  notifyLeaveApproved,
  notifyLeaveRejected,
  notifyGradesPosted,
  notifyAttendanceIssue,
  notifyFeesDue,
  notifyAssignmentDue
};
