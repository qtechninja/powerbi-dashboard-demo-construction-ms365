function createSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'planning',
      startDate TEXT NOT NULL,
      endDate TEXT NOT NULL,
      budgetTotal REAL NOT NULL,
      spentToDate REAL NOT NULL DEFAULT 0,
      completionPct REAL NOT NULL DEFAULT 0,
      contractor TEXT NOT NULL DEFAULT '',
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cost_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      projectId INTEGER NOT NULL,
      costCode TEXT NOT NULL,
      description TEXT NOT NULL,
      budgeted REAL NOT NULL,
      actual REAL NOT NULL,
      date TEXT NOT NULL,
      FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS kpi_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      label TEXT NOT NULL,
      value REAL NOT NULL,
      unit TEXT NOT NULL,
      trend TEXT NOT NULL DEFAULT 'stable',
      recordedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

module.exports = { createSchema };
