const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  try {
    const db = req.app.locals.db;
    const { projectId } = req.query;

    if (projectId) {
      const rows = db.prepare(`
        SELECT costCode, description,
               SUM(budgeted) as budgeted,
               SUM(actual) as actual,
               SUM(actual - budgeted) as variance
        FROM cost_entries
        WHERE projectId = ?
        GROUP BY costCode, description
        ORDER BY costCode
      `).all(projectId);

      return res.json({ data: rows });
    }

    const rows = db.prepare(`
      SELECT id, name as projectName, budgetTotal as budgeted, spentToDate as actual,
             (spentToDate - budgetTotal) as variance, completionPct, status
      FROM projects
      ORDER BY budgetTotal DESC
    `).all();

    res.json({ data: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
