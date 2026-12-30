// ═══════════════════════════════════════════════════════════════════════════
// ADD THESE ROUTES TO YOUR EXISTING backend/routes/drives.js
// Place them BEFORE the module.exports line
// ═══════════════════════════════════════════════════════════════════════════

// ─── IMPORTANT: Also add these requires at the TOP of your drives.js ────────
// const { sendEmailToStudent } = require('../utils/mailer');
// const ExcelJS = require('exceljs');          // npm install exceljs
// const PDFDocument = require('pdfkit');       // npm install pdfkit
// ────────────────────────────────────────────────────────────────────────────

// ── GET /api/drives/mine — Updated to include per-round status for student ──
// REPLACE your existing /mine route with this one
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
          attended:  attendance?.present ?? undefined,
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
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ── POST /api/drives/:id/send-email — PO sends custom email to participants ─
router.post('/:id/send-email', protect, async (req, res) => {
  try {
    if (req.user.role !== 'placement_officer')
      return res.status(403).json({ success: false, message: 'PO only' });

    const { subject, message, recipientType } = req.body;
    // recipientType: 'all' | 'selected' | 'in_process' | 'specific'
    // for 'specific', req.body.studentIds = [id, id, ...]
    if (!subject?.trim() || !message?.trim())
      return res.status(400).json({ success: false, message: 'Subject and message required' });

    const drive = await Drive.findById(req.params.id);
    if (!drive) return res.status(404).json({ success: false, message: 'Drive not found' });

    let participants = drive.participants;
    if (recipientType === 'selected')    participants = participants.filter(p => p.finalStatus === 'selected');
    if (recipientType === 'in_process')  participants = participants.filter(p => p.finalStatus === 'in_process');
    if (recipientType === 'rejected')    participants = participants.filter(p => p.finalStatus === 'rejected');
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
      } catch { /* skip failed */ }
    }

    res.json({ success: true, message: `Email sent to ${sent} student${sent !== 1 ? 's' : ''}` });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ── GET /api/drives/:id/export/excel — Drive results Excel export (PO) ──────
router.get('/:id/export/excel', protect, async (req, res) => {
  try {
    if (req.user.role !== 'placement_officer')
      return res.status(403).json({ success: false, message: 'PO only' });

    const drive = await Drive.findById(req.params.id).lean();
    if (!drive) return res.status(404).json({ success: false, message: 'Drive not found' });

    const ExcelJS = require('exceljs');
    const wb  = new ExcelJS.Workbook();
    wb.creator = 'PlacePro';

    // ── Sheet 1: Participants summary
    const ws1 = wb.addWorksheet('Drive Results');
    ws1.columns = [
      { header: 'Name',          key: 'name',         width: 22 },
      { header: 'Email',         key: 'email',        width: 28 },
      { header: 'Enrollment No', key: 'enrollmentNo', width: 16 },
      { header: 'Final Status',  key: 'finalStatus',  width: 14 },
      { header: 'Offer Letter',  key: 'offer',        width: 12 },
    ];
    styleHeader(ws1);
    drive.participants.forEach(p => {
      ws1.addRow({
        name:         p.name,
        email:        p.email,
        enrollmentNo: p.enrollmentNo || '-',
        finalStatus:  p.finalStatus,
        offer:        p.offerLetter ? 'Yes' : 'No',
      });
    });

    // ── Sheet per round
    drive.rounds.forEach((round, idx) => {
      const ws = wb.addWorksheet(`Round ${idx + 1} - ${round.name}`);
      ws.columns = [
        { header: 'Name',      key: 'name',    width: 22 },
        { header: 'Attended',  key: 'attended', width: 10 },
        { header: 'Result',    key: 'result',  width: 14 },
        { header: 'Remarks',   key: 'remarks', width: 30 },
      ];
      styleHeader(ws);

      // merge attendance + results by student
      const attendMap = {};
      round.attendance?.forEach(a => { attendMap[a.student.toString()] = a.present; });
      const resultMap = {};
      round.results?.forEach(r => { resultMap[r.student.toString()] = { status: r.status, remarks: r.remarks }; });

      drive.participants.forEach(p => {
        const sid = p.student.toString();
        ws.addRow({
          name:     p.name,
          attended: attendMap[sid] !== undefined ? (attendMap[sid] ? 'Yes' : 'No') : '-',
          result:   resultMap[sid]?.status || 'pending',
          remarks:  resultMap[sid]?.remarks || '',
        });
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="drive-${drive.company}-results.xlsx"`);
    await wb.xlsx.write(res);
    res.end();
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ── GET /api/jobs/export/applicants/:id — Applicants per job Excel (PO) ─────
// NOTE: Add this to jobs.js router, not drives.js
// Keeping here for reference — see jobs_export_route.js

// ── GET /api/student-lists/export/excel — Approved lists Excel (PO + Chair) ─
// NOTE: Add this to studentLists.js router — see studentLists_export_route.js

// Helper: style header row
function styleHeader(ws) {
  const headerRow = ws.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  headerRow.height = 20;
}
