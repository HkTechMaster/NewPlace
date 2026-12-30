const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const Drive       = require('../models/Drive');
const Job         = require('../models/Job');
const Student     = require('../models/Student');
const StudentList = require('../models/StudentList');
const Course      = require('../models/Course');

// ── Helper: style Excel header row ──────────────────────────────────────────
const styleHeader = (ws) => {
  const row = ws.getRow(1);
  row.font      = { bold: true, color: { argb: 'FFFFFFFF' } };
  row.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A5F' } };
  row.alignment = { vertical: 'middle', horizontal: 'center' };
  row.height    = 22;
};

// ── Helper: color status cells ───────────────────────────────────────────────
const statusColor = {
  selected:   'FF10B981',
  approved:   'FF10B981',
  rejected:   'FFEF4444',
  in_process: 'FFF59E0B',
  pending:    'FF94A3B8',
  next_round: 'FF3B82F6',
  completed:  'FF3B82F6',
};

// ════════════════════════════════════════════════════════════════════════════
// PO EXPORTS
// ════════════════════════════════════════════════════════════════════════════

// ── GET /api/exports/po/drive/:driveId/excel ─────────────────────────────────
router.get('/po/drive/:driveId/excel', protect, async (req, res) => {
  try {
    if (req.user.role !== 'placement_officer')
      return res.status(403).json({ success: false, message: 'PO only' });

    const drive = await Drive.findById(req.params.driveId).lean();
    if (!drive) return res.status(404).json({ success: false, message: 'Drive not found' });

    const ExcelJS = require('exceljs');
    const wb = new ExcelJS.Workbook();
    wb.creator = 'PlacePro';

    // Sheet 1 — Summary
    const ws1 = wb.addWorksheet('Summary');
    ws1.columns = [
      { header: 'Name',          key: 'name',         width: 24 },
      { header: 'Email',         key: 'email',        width: 30 },
      { header: 'Enrollment No', key: 'enrollmentNo', width: 16 },
      { header: 'CGPA',          key: 'cgpa',         width: 8  },
      { header: 'Final Status',  key: 'finalStatus',  width: 14 },
      { header: 'Offer Letter',  key: 'offer',        width: 14 },
    ];
    styleHeader(ws1);
    drive.participants.forEach(p => {
      const row = ws1.addRow({
        name:         p.name,
        email:        p.email,
        enrollmentNo: p.enrollmentNo || '-',
        cgpa:         p.cgpa || '-',
        finalStatus:  p.finalStatus,
        offer:        p.offerLetter ? 'Uploaded' : 'Pending',
      });
      const statusCell = row.getCell('finalStatus');
      const color = statusColor[p.finalStatus];
      if (color) statusCell.font = { bold: true, color: { argb: color } };
    });

    // Sheet per round
    drive.rounds.forEach((round, idx) => {
      const ws = wb.addWorksheet(`R${idx + 1} - ${round.name.slice(0, 20)}`);
      ws.columns = [
        { header: 'Name',      key: 'name',     width: 24 },
        { header: 'Attended',  key: 'attended', width: 10 },
        { header: 'Result',    key: 'result',   width: 14 },
        { header: 'Remarks',   key: 'remarks',  width: 34 },
      ];
      styleHeader(ws);

      const attendMap = {};
      round.attendance?.forEach(a => { attendMap[a.student.toString()] = a.present; });
      const resultMap = {};
      round.results?.forEach(r => { resultMap[r.student.toString()] = r; });

      drive.participants.forEach(p => {
        const sid = p.student.toString();
        const row = ws.addRow({
          name:     p.name,
          attended: attendMap[sid] !== undefined ? (attendMap[sid] ? 'Yes' : 'No') : '-',
          result:   resultMap[sid]?.status || 'pending',
          remarks:  resultMap[sid]?.remarks || '',
        });
        const resultCell = row.getCell('result');
        const color = statusColor[resultMap[sid]?.status];
        if (color) resultCell.font = { bold: true, color: { argb: color } };
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="drive-${drive.company}-${drive.title}.xlsx"`);
    await wb.xlsx.write(res);
    res.end();
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ── GET /api/exports/po/job/:jobId/applicants/excel ──────────────────────────
router.get('/po/job/:jobId/applicants/excel', protect, async (req, res) => {
  try {
    if (req.user.role !== 'placement_officer')
      return res.status(403).json({ success: false, message: 'PO only' });

    const job = await Job.findById(req.params.jobId).lean();
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    const studentIds = job.applications.map(a => a.student);
    const students   = await Student.find({ _id: { $in: studentIds } })
      .populate('course', 'name code').lean();

    const studentMap = {};
    students.forEach(s => { studentMap[s._id.toString()] = s; });

    const ExcelJS = require('exceljs');
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Applicants');
    ws.columns = [
      { header: 'Name',          key: 'name',         width: 24 },
      { header: 'Email',         key: 'email',        width: 30 },
      { header: 'Enrollment No', key: 'enrollmentNo', width: 16 },
      { header: 'Course',        key: 'course',       width: 20 },
      { header: 'Batch',         key: 'batch',        width: 10 },
      { header: 'CGPA',          key: 'cgpa',         width: 8  },
      { header: 'Status',        key: 'status',       width: 14 },
      { header: 'Applied By',    key: 'addedBy',      width: 12 },
      { header: 'Applied At',    key: 'appliedAt',    width: 18 },
    ];
    styleHeader(ws);

    job.applications.forEach(app => {
      const s = studentMap[app.student.toString()];
      if (!s) return;
      const row = ws.addRow({
        name:         s.name,
        email:        s.email,
        enrollmentNo: s.enrollmentNo || '-',
        course:       s.course?.name || s.courseName || '-',
        batch:        s.batch || '-',
        cgpa:         '-',
        status:       app.status || 'applied',
        addedBy:      app.addedBy || 'student',
        appliedAt:    app.appliedAt ? new Date(app.appliedAt).toLocaleDateString('en-IN') : '-',
      });
      const statusCell = row.getCell('status');
      const color = statusColor[app.status || 'applied'];
      if (color) statusCell.font = { bold: true, color: { argb: color } };
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${job.company}-applicants.xlsx"`);
    await wb.xlsx.write(res);
    res.end();
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ── GET /api/exports/po/student-lists/excel ──────────────────────────────────
router.get('/po/student-lists/excel', protect, async (req, res) => {
  try {
    if (req.user.role !== 'placement_officer')
      return res.status(403).json({ success: false, message: 'PO only' });

    const facultyId = req.user.skillFaculty?._id || req.user.skillFaculty;
    const lists = await StudentList.find({ skillFaculty: facultyId, status: 'approved' }).lean();

    const ExcelJS = require('exceljs');
    const wb = new ExcelJS.Workbook();

    lists.forEach(list => {
      const sheetName = `${list.courseCode || list.courseName?.slice(0, 10)} ${list.batch}`.slice(0, 31);
      const ws = wb.addWorksheet(sheetName);
      ws.columns = [
        { header: 'Name',          key: 'name',         width: 24 },
        { header: 'Email',         key: 'email',        width: 30 },
        { header: 'Enrollment No', key: 'enrollmentNo', width: 16 },
        { header: 'Semester',      key: 'semester',     width: 10 },
        { header: 'Course',        key: 'course',       width: 20 },
        { header: 'Batch',         key: 'batch',        width: 10 },
      ];
      styleHeader(ws);
      list.students.forEach(s => {
        ws.addRow({
          name:         s.name,
          email:        s.email,
          enrollmentNo: s.enrollmentNo || '-',
          semester:     s.semester || '-',
          course:       list.courseName,
          batch:        list.batch,
        });
      });
    });

    if (!wb.worksheets.length) wb.addWorksheet('No Data').addRow(['No approved lists found']);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="approved-student-lists.xlsx"');
    await wb.xlsx.write(res);
    res.end();
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ════════════════════════════════════════════════════════════════════════════
// CHAIRPERSON EXPORTS
// ════════════════════════════════════════════════════════════════════════════

// ── GET /api/exports/chair/list/:listId/excel ────────────────────────────────
router.get('/chair/list/:listId/excel', protect, async (req, res) => {
  try {
    if (req.user.role !== 'chairperson')
      return res.status(403).json({ success: false, message: 'Chairperson only' });

    const list = await StudentList.findById(req.params.listId).lean();
    if (!list) return res.status(404).json({ success: false, message: 'List not found' });

    const ExcelJS = require('exceljs');
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Student List');
    ws.columns = [
      { header: '#',             key: 'no',           width: 5  },
      { header: 'Name',          key: 'name',         width: 24 },
      { header: 'Email',         key: 'email',        width: 30 },
      { header: 'Enrollment No', key: 'enrollmentNo', width: 16 },
      { header: 'Semester',      key: 'semester',     width: 10 },
    ];
    styleHeader(ws);

    // Meta info rows at top
    ws.spliceRows(1, 0,
      [`List: ${list.name}`],
      [`Course: ${list.courseName} (${list.courseCode || ''})`],
      [`Batch: ${list.batch}`],
      [`Status: ${list.status}`],
      [`Total Students: ${list.students.length}`],
      []
    );
    // re-style header (now row 7)
    const headerRow = ws.getRow(7);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A5F' } };

    list.students.forEach((s, i) => {
      ws.addRow({ no: i + 1, name: s.name, email: s.email, enrollmentNo: s.enrollmentNo || '-', semester: s.semester || '-' });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${list.name}-students.xlsx"`);
    await wb.xlsx.write(res);
    res.end();
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ── GET /api/exports/chair/course-report/excel ───────────────────────────────
router.get('/chair/course-report/excel', protect, async (req, res) => {
  try {
    if (req.user.role !== 'chairperson')
      return res.status(403).json({ success: false, message: 'Chairperson only' });

    const deptCode = req.user.departmentCode;
    const lists = await StudentList.find({ status: 'approved' })
      .populate('course', 'name code departmentCode').lean();

    const filtered = lists.filter(l =>
      l.course?.departmentCode === deptCode ||
      l.course?.departmentName === req.user.departmentName
    );

    // Group by course
    const courseMap = {};
    filtered.forEach(list => {
      const key = list.courseName;
      if (!courseMap[key]) courseMap[key] = { courseName: key, courseCode: list.courseCode || '', batches: {} };
      if (!courseMap[key].batches[list.batch]) courseMap[key].batches[list.batch] = [];
      courseMap[key].batches[list.batch].push(...list.students);
    });

    const ExcelJS = require('exceljs');
    const wb = new ExcelJS.Workbook();

    Object.values(courseMap).forEach(course => {
      const sheetName = (course.courseCode || course.courseName).slice(0, 31);
      const ws = wb.addWorksheet(sheetName);
      ws.columns = [
        { header: 'Name',          key: 'name',         width: 24 },
        { header: 'Email',         key: 'email',        width: 30 },
        { header: 'Enrollment No', key: 'enrollmentNo', width: 16 },
        { header: 'Semester',      key: 'semester',     width: 10 },
        { header: 'Batch',         key: 'batch',        width: 10 },
      ];
      styleHeader(ws);

      Object.entries(course.batches).forEach(([batch, students]) => {
        // Batch separator row
        const sepRow = ws.addRow([`Batch: ${batch} (${students.length} students)`]);
        sepRow.font = { bold: true, italic: true, color: { argb: 'FF3B82F6' } };

        students.forEach(s => {
          ws.addRow({ name: s.name, email: s.email, enrollmentNo: s.enrollmentNo || '-', semester: s.semester || '-', batch });
        });
        ws.addRow([]); // blank separator
      });
    });

    if (!wb.worksheets.length) wb.addWorksheet('No Data').addRow(['No approved lists found']);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="course-wise-report.xlsx"');
    await wb.xlsx.write(res);
    res.end();
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
