function getAll(db) {
  return db.prepare('SELECT * FROM projects ORDER BY createdAt DESC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
}

function create(db, data) {
  const stmt = db.prepare(`
    INSERT INTO projects (name, status, startDate, endDate, budgetTotal, spentToDate, completionPct, contractor)
    VALUES (@name, @status, @startDate, @endDate, @budgetTotal, @spentToDate, @completionPct, @contractor)
  `);
  const { lastInsertRowid } = stmt.run(data);
  return getById(db, lastInsertRowid);
}

function update(db, id, data) {
  const fields = Object.keys(data).map(k => `${k} = @${k}`).join(', ');
  const stmt = db.prepare(`UPDATE projects SET ${fields} WHERE id = @id`);
  stmt.run({ ...data, id });
  return getById(db, id);
}

function remove(db, id) {
  return db.prepare('DELETE FROM projects WHERE id = ?').run(id);
}

module.exports = { getAll, getById, create, update, remove };
