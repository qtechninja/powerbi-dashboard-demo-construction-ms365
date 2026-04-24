function getLatest(db) {
  return db.prepare(`
    SELECT ks.*
    FROM kpi_snapshots ks
    INNER JOIN (
      SELECT label, MAX(recordedAt) as maxAt
      FROM kpi_snapshots
      GROUP BY label
    ) latest ON ks.label = latest.label AND ks.recordedAt = latest.maxAt
    ORDER BY ks.id
  `).all();
}

function getAll(db) {
  return db.prepare('SELECT * FROM kpi_snapshots ORDER BY recordedAt DESC').all();
}

function create(db, data) {
  const stmt = db.prepare(`
    INSERT INTO kpi_snapshots (label, value, unit, trend)
    VALUES (@label, @value, @unit, @trend)
  `);
  const { lastInsertRowid } = stmt.run(data);
  return db.prepare('SELECT * FROM kpi_snapshots WHERE id = ?').get(lastInsertRowid);
}

module.exports = { getLatest, getAll, create };
