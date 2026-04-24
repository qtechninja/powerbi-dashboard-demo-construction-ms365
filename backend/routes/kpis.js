const express = require('express');
const router = express.Router();
const KpiSnapshot = require('../models/KpiSnapshot');

router.get('/', (req, res) => {
  try {
    const db = req.app.locals.db;

    const activeCount = db.prepare("SELECT COUNT(*) as cnt FROM projects WHERE status = 'active'").get().cnt;
    const totalSpent = db.prepare('SELECT SUM(spentToDate) as total FROM projects').get().total || 0;
    const totalBudget = db.prepare('SELECT SUM(budgetTotal) as total FROM projects').get().total || 0;

    const stored = KpiSnapshot.getLatest(db);
    const tasksKpi = stored.find(k => k.label === 'Tasks Overdue') || { value: 0, trend: 'stable' };
    const rfisKpi = stored.find(k => k.label === 'RFIs Open') || { value: 0, trend: 'stable' };

    const kpis = [
      {
        id: 1,
        label: 'Budget Spent',
        value: Math.round(totalSpent / 1000000 * 10) / 10,
        unit: 'M',
        trend: 'up',
        detail: `$${(totalSpent / 1000000).toFixed(1)}M of $${(totalBudget / 1000000).toFixed(1)}M total`,
      },
      {
        id: 2,
        label: 'Active Projects',
        value: activeCount,
        unit: 'count',
        trend: 'stable',
        detail: `${activeCount} projects in progress`,
      },
      {
        id: 3,
        label: 'Tasks Overdue',
        value: tasksKpi.value,
        unit: 'count',
        trend: tasksKpi.trend,
        detail: 'Across all active projects',
      },
      {
        id: 4,
        label: 'RFIs Open',
        value: rfisKpi.value,
        unit: 'count',
        trend: rfisKpi.trend,
        detail: 'Pending contractor responses',
      },
    ];

    res.json({ data: kpis });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
