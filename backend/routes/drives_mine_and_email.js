// ═══════════════════════════════════════════════════════════════════════════
// ADD / REPLACE in backend/routes/drives.js
// ═══════════════════════════════════════════════════════════════════════════

// ── ADD this require at top of drives.js (if not already there) ─────────────
// const { sendEmailToStudent } = require('../utils/mailer');


// ── REPLACE your existing GET /mine route with this ─────────────────────────
// This adds myRounds (per-round attendance + result) to the response

router.get('/mine', protect, async (req, res) => {
  try {
    if (req.user.role !== 'student')
      return res.status(403).json({ success: false, message: 'Students only' });

    const drives = await Drive.find({
      'participants.student': req.user._id,
    }).lean();

    const result = drives.map(drive => {
      const participant = drive.participants.find(
        p => p.student.toString() === req.user._id.toString()
      );

      // Build per-round status for this student
      const myRounds = drive.rounds.map(round => {
        const attendance = round.attendance?.find(
          a => a.student.toString() === req.user._id.toString()
        );
        const result = round.results?.find(
          r => r.student.toString() === req.user._id.toString()
        );
        return {
          name:      round.name,
          type:      round.type,
          date:      round.date,
          attended:  attendance ? attendance.present : undefined,
          myResult:  result?.status || 'pending',
        };
      });

      return {
        _id:         drive._id,
        title:       drive.title,
        company:     drive.company,
        driveStatus: drive.driveStatus,
        startDate:   drive.startDate,
        myStatus:    participant?.finalStatus || 'in_process',
        offerLetter: participant?.offerLetter || '',
        myRounds,
      };
    });

    res.json({ success: true, drives: result });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});


// ── ADD this new route anywhere before module.exports ───────────────────────
// POST /api/drives/:id/send-email — PO sends custom email to participants

router.post('/:id/send-email', protect, async (req, res) => {
  try {
    if (req.user.role !== 'placement_officer')
      return res.status(403).json({ success: false, message: 'PO only' });

    const { subject, message, recipientType } = req.body;
    if (!subject?.trim() || !message?.trim())
      return res.status(400).json({ success: false, message: 'Subject and message required' });

    const drive = await Drive.findById(req.params.id).lean();
    if (!drive) return res.status(404).json({ success: false, message: 'Drive not found' });

    let participants = [...drive.participants];

    if (recipientType === 'selected')   participants = participants.filter(p => p.finalStatus === 'selected');
    if (recipientType === 'in_process') participants = participants.filter(p => p.finalStatus === 'in_process');
    if (recipientType === 'rejected')   participants = participants.filter(p => p.finalStatus === 'rejected');
    if (recipientType === 'specific' && req.body.studentIds?.length) {
      participants = participants.filter(p => req.body.studentIds.includes(p.student.toString()));
    }

    if (!participants.length)
      return res.status(400).json({ success: false, message: 'No matching participants' });

    let sent = 0;
    for (const p of participants) {
      if (!p.email) continue;
      try {
        await sendEmailToStudent(p.email, p.name, subject.trim(), message.trim());
        sent++;
      } catch { /* skip failed individual */ }
    }

    res.json({ success: true, message: `Email sent to ${sent} student${sent !== 1 ? 's' : ''}` });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});
