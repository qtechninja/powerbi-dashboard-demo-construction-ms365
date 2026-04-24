function seed(db) {
  const projectCount = db.prepare('SELECT COUNT(*) as cnt FROM projects').get().cnt;
  if (projectCount > 0) return;

  const insertProject = db.prepare(`
    INSERT INTO projects (name, status, startDate, endDate, budgetTotal, spentToDate, completionPct, contractor, createdAt)
    VALUES (@name, @status, @startDate, @endDate, @budgetTotal, @spentToDate, @completionPct, @contractor, @createdAt)
  `);

  const insertCost = db.prepare(`
    INSERT INTO cost_entries (projectId, costCode, description, budgeted, actual, date)
    VALUES (@projectId, @costCode, @description, @budgeted, @actual, @date)
  `);

  const insertKpi = db.prepare(`
    INSERT INTO kpi_snapshots (label, value, unit, trend, recordedAt)
    VALUES (@label, @value, @unit, @trend, @recordedAt)
  `);

  const projects = [
    { name: 'Westfield Commercial Tower', status: 'active', startDate: '2023-03-15', endDate: '2025-09-30', budgetTotal: 45000000, spentToDate: 29250000, completionPct: 65, contractor: 'Turner Construction', createdAt: '2023-03-01T00:00:00Z' },
    { name: 'Harbor Bridge Rehabilitation', status: 'active', startDate: '2024-01-10', endDate: '2025-06-30', budgetTotal: 28500000, spentToDate: 23370000, completionPct: 82, contractor: 'Bechtel Group', createdAt: '2023-12-15T00:00:00Z' },
    { name: 'Central Park Mixed-Use Development', status: 'active', startDate: '2024-06-01', endDate: '2026-12-31', budgetTotal: 78000000, spentToDate: 26520000, completionPct: 34, contractor: 'Skanska USA', createdAt: '2024-05-01T00:00:00Z' },
    { name: 'Riverside Hospital Wing Extension', status: 'completed', startDate: '2022-09-01', endDate: '2024-11-30', budgetTotal: 32000000, spentToDate: 31040000, completionPct: 100, contractor: 'PCL Construction', createdAt: '2022-08-01T00:00:00Z' },
    { name: 'Metro Station Upgrade Phase 2', status: 'active', startDate: '2024-03-15', endDate: '2025-11-30', budgetTotal: 18200000, spentToDate: 10192000, completionPct: 56, contractor: 'Kiewit Corporation', createdAt: '2024-02-20T00:00:00Z' },
    { name: 'Greenfield Industrial Warehouse', status: 'planning', startDate: '2025-02-01', endDate: '2026-04-30', budgetTotal: 12500000, spentToDate: 1000000, completionPct: 8, contractor: 'DPR Construction', createdAt: '2025-01-15T00:00:00Z' },
    { name: 'Downtown Office Renovation', status: 'active', startDate: '2024-08-01', endDate: '2025-04-30', budgetTotal: 5500000, spentToDate: 3905000, completionPct: 71, contractor: 'Hensel Phelps', createdAt: '2024-07-15T00:00:00Z' },
    { name: 'Pacific Highway Overpass', status: 'active', startDate: '2023-11-01', endDate: '2026-03-31', budgetTotal: 67000000, spentToDate: 29480000, completionPct: 44, contractor: 'Granite Construction', createdAt: '2023-10-15T00:00:00Z' },
    { name: 'Northside Community Center', status: 'completed', startDate: '2023-05-01', endDate: '2024-08-31', budgetTotal: 8200000, spentToDate: 8036000, completionPct: 100, contractor: 'McCarthy Building Companies', createdAt: '2023-04-15T00:00:00Z' },
    { name: 'Tech Campus Building C', status: 'planning', startDate: '2025-04-01', endDate: '2026-10-31', budgetTotal: 22000000, spentToDate: 2640000, completionPct: 12, contractor: 'Webcor Builders', createdAt: '2025-03-01T00:00:00Z' },
  ];

  const seedAll = db.transaction(() => {
    const ids = projects.map(p => {
      const res = insertProject.run(p);
      return res.lastInsertRowid;
    });

    const costData = [
      // Project 1: Westfield Commercial Tower
      { projectId: ids[0], costCode: '01-000', description: 'General Requirements', budgeted: 2250000, actual: 2100000, date: '2024-01-15' },
      { projectId: ids[0], costCode: '02-100', description: 'Site Preparation & Earthwork', budgeted: 1800000, actual: 1950000, date: '2023-05-10' },
      { projectId: ids[0], costCode: '03-000', description: 'Concrete & Foundations', budgeted: 8500000, actual: 8750000, date: '2023-08-20' },
      { projectId: ids[0], costCode: '05-000', description: 'Structural Steel', budgeted: 12000000, actual: 11800000, date: '2023-11-30' },
      { projectId: ids[0], costCode: '08-000', description: 'Doors, Windows & Glazing', budgeted: 3200000, actual: 3100000, date: '2024-03-15' },
      { projectId: ids[0], costCode: '09-000', description: 'Interior Finishes', budgeted: 6500000, actual: 4200000, date: '2024-06-01' },
      { projectId: ids[0], costCode: '15-000', description: 'Mechanical & HVAC', budgeted: 5800000, actual: 3950000, date: '2024-08-15' },
      { projectId: ids[0], costCode: '16-000', description: 'Electrical Systems', budgeted: 4950000, actual: 3400000, date: '2024-09-01' },

      // Project 2: Harbor Bridge Rehabilitation
      { projectId: ids[1], costCode: '01-000', description: 'General Requirements', budgeted: 1425000, actual: 1400000, date: '2024-02-01' },
      { projectId: ids[1], costCode: '02-200', description: 'Demolition & Removal', budgeted: 2850000, actual: 2920000, date: '2024-03-15' },
      { projectId: ids[1], costCode: '03-000', description: 'Concrete Repairs', budgeted: 7125000, actual: 7350000, date: '2024-05-01' },
      { projectId: ids[1], costCode: '05-000', description: 'Steel Reinforcement', budgeted: 9500000, actual: 9200000, date: '2024-07-20' },
      { projectId: ids[1], costCode: '07-000', description: 'Waterproofing & Coatings', budgeted: 3800000, actual: 3800000, date: '2024-09-10' },
      { projectId: ids[1], costCode: '16-000', description: 'Bridge Lighting Systems', budgeted: 3800000, actual: 3200000, date: '2024-11-01' },

      // Project 3: Central Park Mixed-Use
      { projectId: ids[2], costCode: '01-000', description: 'General Requirements', budgeted: 3900000, actual: 3200000, date: '2024-07-01' },
      { projectId: ids[2], costCode: '02-100', description: 'Site Preparation', budgeted: 4680000, actual: 4900000, date: '2024-08-15' },
      { projectId: ids[2], costCode: '03-000', description: 'Concrete & Foundations', budgeted: 15600000, actual: 12400000, date: '2024-10-01' },
      { projectId: ids[2], costCode: '05-000', description: 'Structural Steel Frame', budgeted: 21000000, actual: 8500000, date: '2024-12-01' },
      { projectId: ids[2], costCode: '15-000', description: 'Mechanical Systems', budgeted: 11700000, actual: 2800000, date: '2025-01-15' },
      { projectId: ids[2], costCode: '16-000', description: 'Electrical & Communications', budgeted: 9360000, actual: 1800000, date: '2025-02-01' },

      // Project 4: Riverside Hospital Wing
      { projectId: ids[3], costCode: '01-000', description: 'General Requirements', budgeted: 1600000, actual: 1580000, date: '2022-10-01' },
      { projectId: ids[3], costCode: '02-100', description: 'Site & Civil Works', budgeted: 2240000, actual: 2280000, date: '2022-11-15' },
      { projectId: ids[3], costCode: '03-000', description: 'Structural Concrete', budgeted: 6400000, actual: 6250000, date: '2023-03-20' },
      { projectId: ids[3], costCode: '09-000', description: 'Interior Finishes & Fit-Out', budgeted: 8000000, actual: 7920000, date: '2023-10-01' },
      { projectId: ids[3], costCode: '15-000', description: 'Medical Gas & HVAC', budgeted: 7680000, actual: 7600000, date: '2024-05-01' },
      { projectId: ids[3], costCode: '16-000', description: 'Electrical & Emergency Power', budgeted: 6080000, actual: 5890000, date: '2024-09-15' },

      // Project 5: Metro Station Upgrade
      { projectId: ids[4], costCode: '01-000', description: 'General Requirements', budgeted: 910000, actual: 890000, date: '2024-04-01' },
      { projectId: ids[4], costCode: '02-200', description: 'Demolition', budgeted: 1820000, actual: 1950000, date: '2024-05-15' },
      { projectId: ids[4], costCode: '03-000', description: 'Concrete Platform Works', budgeted: 4550000, actual: 4300000, date: '2024-07-01' },
      { projectId: ids[4], costCode: '08-000', description: 'Doors & Access Systems', budgeted: 2730000, actual: 2600000, date: '2024-09-20' },
      { projectId: ids[4], costCode: '16-000', description: 'Electrical & Signalling', budgeted: 5460000, actual: 3950000, date: '2024-11-01' },

      // Project 6: Greenfield Industrial
      { projectId: ids[5], costCode: '01-000', description: 'General Requirements', budgeted: 625000, actual: 480000, date: '2025-03-01' },
      { projectId: ids[5], costCode: '02-100', description: 'Site Preparation', budgeted: 1875000, actual: 520000, date: '2025-04-01' },
      { projectId: ids[5], costCode: '03-000', description: 'Slab & Foundations', budgeted: 3125000, actual: 0, date: '2025-05-01' },
      { projectId: ids[5], costCode: '05-000', description: 'Steel Structure', budgeted: 3750000, actual: 0, date: '2025-07-01' },
      { projectId: ids[5], costCode: '16-000', description: 'Electrical & Industrial Power', budgeted: 1875000, actual: 0, date: '2025-10-01' },

      // Project 7: Downtown Office Renovation
      { projectId: ids[6], costCode: '02-200', description: 'Demolition', budgeted: 275000, actual: 290000, date: '2024-08-15' },
      { projectId: ids[6], costCode: '09-000', description: 'Interior Finishes', budgeted: 1650000, actual: 1580000, date: '2024-10-01' },
      { projectId: ids[6], costCode: '15-000', description: 'HVAC Upgrade', budgeted: 1100000, actual: 1060000, date: '2024-11-15' },
      { projectId: ids[6], costCode: '16-000', description: 'Electrical Upgrade', budgeted: 825000, actual: 780000, date: '2024-12-01' },
      { projectId: ids[6], costCode: '08-000', description: 'Glazing & Partitions', budgeted: 660000, actual: 610000, date: '2025-01-15' },
      { projectId: ids[6], costCode: '01-000', description: 'General Requirements', budgeted: 275000, actual: 265000, date: '2025-02-01' },

      // Project 8: Pacific Highway Overpass
      { projectId: ids[7], costCode: '01-000', description: 'General Requirements', budgeted: 3350000, actual: 3100000, date: '2023-12-01' },
      { projectId: ids[7], costCode: '02-100', description: 'Earthworks & Grading', budgeted: 8040000, actual: 7800000, date: '2024-01-15' },
      { projectId: ids[7], costCode: '03-000', description: 'Concrete Piers & Deck', budgeted: 20100000, actual: 14200000, date: '2024-04-01' },
      { projectId: ids[7], costCode: '05-000', description: 'Structural Steel Girders', budgeted: 16750000, actual: 8600000, date: '2024-08-01' },
      { projectId: ids[7], costCode: '07-000', description: 'Waterproofing & Drainage', budgeted: 6700000, actual: 3200000, date: '2024-11-01' },
      { projectId: ids[7], costCode: '16-000', description: 'Road Lighting', budgeted: 3350000, actual: 1200000, date: '2025-02-01' },

      // Project 9: Northside Community Center
      { projectId: ids[8], costCode: '01-000', description: 'General Requirements', budgeted: 410000, actual: 405000, date: '2023-06-01' },
      { projectId: ids[8], costCode: '03-000', description: 'Concrete Works', budgeted: 1640000, actual: 1620000, date: '2023-08-15' },
      { projectId: ids[8], costCode: '09-000', description: 'Interior Finishes', budgeted: 2460000, actual: 2390000, date: '2023-12-01' },
      { projectId: ids[8], costCode: '15-000', description: 'Mechanical Services', budgeted: 1230000, actual: 1210000, date: '2024-03-01' },
      { projectId: ids[8], costCode: '16-000', description: 'Electrical', budgeted: 820000, actual: 815000, date: '2024-06-01' },

      // Project 10: Tech Campus Building C
      { projectId: ids[9], costCode: '01-000', description: 'General Requirements', budgeted: 1100000, actual: 850000, date: '2025-05-01' },
      { projectId: ids[9], costCode: '02-100', description: 'Site Preparation', budgeted: 2200000, actual: 1200000, date: '2025-06-15' },
      { projectId: ids[9], costCode: '03-000', description: 'Concrete & Foundations', budgeted: 4400000, actual: 590000, date: '2025-08-01' },
      { projectId: ids[9], costCode: '05-000', description: 'Structural Frame', budgeted: 5500000, actual: 0, date: '2025-10-01' },
      { projectId: ids[9], costCode: '15-000', description: 'Mechanical & Lab Services', budgeted: 4400000, actual: 0, date: '2026-02-01' },
      { projectId: ids[9], costCode: '16-000', description: 'Electrical & Data', budgeted: 3300000, actual: 0, date: '2026-04-01' },
    ];

    costData.forEach(c => insertCost.run(c));

    const now = new Date().toISOString();
    const activeCount = db.prepare("SELECT COUNT(*) as cnt FROM projects WHERE status = 'active'").get().cnt;
    const totalSpent = db.prepare('SELECT SUM(spentToDate) as total FROM projects').get().total || 0;

    [
      { label: 'Budget Spent', value: Math.round(totalSpent / 1000000 * 10) / 10, unit: 'M', trend: 'up', recordedAt: now },
      { label: 'Active Projects', value: activeCount, unit: 'count', trend: 'stable', recordedAt: now },
      { label: 'Tasks Overdue', value: 14, unit: 'count', trend: 'down', recordedAt: now },
      { label: 'RFIs Open', value: 23, unit: 'count', trend: 'up', recordedAt: now },
    ].forEach(k => insertKpi.run(k));
  });

  seedAll();
}

module.exports = { seed };
