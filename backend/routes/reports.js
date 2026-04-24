const express = require('express');
const router = express.Router();

router.get('/export', (req, res) => {
  try {
    const db = req.app.locals.db;
    const { type = 'projects', format = 'csv' } = req.query;

    let rows, headers;

    if (type === 'costs') {
      rows = db.prepare(`
        SELECT p.name as projectName, ce.costCode, ce.description,
               ce.budgeted, ce.actual, (ce.actual - ce.budgeted) as variance, ce.date
        FROM cost_entries ce
        JOIN projects p ON p.id = ce.projectId
        ORDER BY p.name, ce.costCode
      `).all();
      headers = ['Project', 'Cost Code', 'Description', 'Budgeted', 'Actual', 'Variance', 'Date'];
    } else {
      rows = db.prepare('SELECT * FROM projects ORDER BY name').all();
      headers = ['ID', 'Name', 'Status', 'Start Date', 'End Date', 'Budget Total', 'Spent To Date', 'Completion %', 'Contractor', 'Created At'];
    }

    if (format === 'csv') {
      const escape = (v) => {
        if (v == null) return '';
        const s = String(v);
        if (s.includes(',') || s.includes('"') || s.includes('\n')) {
          return `"${s.replace(/"/g, '""')}"`;
        }
        return s;
      };

      let csv = headers.map(escape).join(',') + '\n';

      if (type === 'costs') {
        rows.forEach(r => {
          csv += [r.projectName, r.costCode, r.description, r.budgeted, r.actual, r.variance, r.date].map(escape).join(',') + '\n';
        });
      } else {
        rows.forEach(r => {
          csv += [r.id, r.name, r.status, r.startDate, r.endDate, r.budgetTotal, r.spentToDate, r.completionPct, r.contractor, r.createdAt].map(escape).join(',') + '\n';
        });
      }

      const filename = type === 'costs' ? 'cost-report.csv' : 'projects-report.csv';
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.send(csv);
    }

    res.json({ data: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
