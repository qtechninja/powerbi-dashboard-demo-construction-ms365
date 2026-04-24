function getAll(db) {
  return db.prepare(`
    SELECT ce.*, p.name as projectName
    FROM cost_entries ce
    JOIN projects p ON p.id = ce.projectId
    ORDER BY ce.date DESC
  `).all();
}

function getByProjectId(db, projectId) {
  const rows = db.prepare('SELECT * FROM cost_entries WHERE projectId = ? ORDER BY costCode').all(projectId);
  return rows.map(r => ({ ...r, variance: r.actual - r.budgeted }));
}

function getById(db, id) {
  const r = db.prepare('SELECT * FROM cost_entries WHERE id = ?').get(id);
  if (!r) return null;
  return { ...r, variance: r.actual - r.budgeted };
}

function create(db, data) {
  const stmt = db.prepare(`
    INSERT INTO cost_entries (projectId, costCode, description, budgeted, actual, date)
    VALUES (@projectId, @costCode, @description, @budgeted, @actual, @date)
  `);
  const { lastInsertRowid } = stmt.run(data);
  return getById(db, lastInsertRowid);
}

function update(db, id, data) {
  const fields = Object.keys(data).map(k => `${k} = @${k}`).join(', ');
  const stmt = db.prepare(`UPDATE cost_entries SET ${fields} WHERE id = @id`);
  stmt.run({ ...data, id });
  return getById(db, id);
}

function remove(db, id) {
  return db.prepare('DELETE FROM cost_entries WHERE id = ?').run(id);
}

module.exports = { getAll, getByProjectId, getById, create, update, remove };
