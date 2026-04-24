const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const CostEntry = require('../models/CostEntry');

router.get('/', (req, res) => {
  try {
    const projects = Project.getAll(req.app.locals.db);
    res.json({ data: projects });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const project = Project.getById(req.app.locals.db, req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json({ data: project });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/:id/costs', (req, res) => {
  try {
    const project = Project.getById(req.app.locals.db, req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    const costs = CostEntry.getByProjectId(req.app.locals.db, req.params.id);
    res.json({ data: costs });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, status, startDate, endDate, budgetTotal, spentToDate, completionPct, contractor } = req.body;
    if (!name || !startDate || !endDate || budgetTotal == null) {
      return res.status(400).json({ error: 'name, startDate, endDate, and budgetTotal are required' });
    }
    const project = Project.create(req.app.locals.db, {
      name,
      status: status || 'planning',
      startDate,
      endDate,
      budgetTotal: Number(budgetTotal),
      spentToDate: Number(spentToDate || 0),
      completionPct: Number(completionPct || 0),
      contractor: contractor || '',
    });
    res.status(201).json({ data: project });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const project = Project.getById(req.app.locals.db, req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const allowed = ['name', 'status', 'startDate', 'endDate', 'budgetTotal', 'spentToDate', 'completionPct', 'contractor'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    const updated = Project.update(req.app.locals.db, req.params.id, updates);
    res.json({ data: updated });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const project = Project.getById(req.app.locals.db, req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    Project.remove(req.app.locals.db, req.params.id);
    res.json({ data: { id: req.params.id } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
