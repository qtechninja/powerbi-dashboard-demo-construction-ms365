import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus, DollarSign, FolderOpen, AlertTriangle, FileQuestion, Download } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { api } from '../lib/api';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorState from '../components/ui/ErrorState';
import Badge from '../components/ui/Badge';
import { Card, CardBody } from '../components/ui/Card';

const kpiIcons = {
  'Budget Spent': DollarSign,
  'Active Projects': FolderOpen,
  'Tasks Overdue': AlertTriangle,
  'RFIs Open': FileQuestion,
};

const kpiColors = {
  'Budget Spent': 'text-primary-600 bg-primary-50',
  'Active Projects': 'text-emerald-600 bg-emerald-50',
  'Tasks Overdue': 'text-amber-600 bg-amber-50',
  'RFIs Open': 'text-violet-600 bg-violet-50',
};

function TrendIcon({ trend }) {
  if (trend === 'up') return <TrendingUp className="w-4 h-4 text-red-500" />;
  if (trend === 'down') return <TrendingDown className="w-4 h-4 text-emerald-500" />;
  return <Minus className="w-4 h-4 text-gray-400" />;
}

const fmtCurrency = (v) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(v);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-900 mb-2">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {fmtCurrency(p.value)}
        </p>
      ))}
    </div>
  );
};

function GanttRow({ project, minDate, totalDays }) {
  const start = new Date(project.startDate);
  const end = new Date(project.endDate);
  const today = new Date();

  const offsetPct = Math.max(0, (start - minDate) / (totalDays * 86400000)) * 100;
  const widthPct = Math.max(1, (end - start) / (totalDays * 86400000)) * 100;

  const statusColors = {
    active: 'bg-primary-500',
    completed: 'bg-emerald-500',
    planning: 'bg-amber-400',
    'on-hold': 'bg-red-400',
  };

  const todayPct = Math.max(0, Math.min(100, (today - minDate) / (totalDays * 86400000) * 100));

  return (
    <div className="flex items-center gap-4 py-2 border-b border-gray-100 last:border-0 group hover:bg-gray-50 px-2 rounded-lg transition-colors">
      <div className="w-52 shrink-0">
        <p className="text-sm font-medium text-gray-900 truncate" title={project.name}>{project.name}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <Badge label={project.status} variant={project.status} />
          <span className="text-xs text-gray-500">{project.completionPct}%</span>
        </div>
      </div>
      <div className="flex-1 relative h-6 bg-gray-100 rounded-full overflow-visible">
        <div
          className={`absolute top-0 h-full rounded-full ${statusColors[project.status] || 'bg-gray-400'} opacity-30`}
          style={{ left: `${offsetPct}%`, width: `${Math.min(widthPct, 100 - offsetPct)}%` }}
        />
        <div
          className={`absolute top-0 h-full rounded-full ${statusColors[project.status] || 'bg-gray-400'}`}
          style={{ left: `${offsetPct}%`, width: `${Math.min(widthPct * (project.completionPct / 100), 100 - offsetPct)}%` }}
        />
        <div
          className="absolute top-[-4px] bottom-[-4px] w-0.5 bg-red-400 opacity-60"
          style={{ left: `${todayPct}%` }}
          title="Today"
        />
      </div>
      <div className="w-32 shrink-0 text-right">
        <p className="text-xs text-gray-500">{project.startDate?.slice(0, 7)}</p>
        <p className="text-xs text-gray-500">{project.endDate?.slice(0, 7)}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [kpis, setKpis] = useState(null);
  const [budget, setBudget] = useState(null);
  const [projects, setProjects] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      api.get('/kpis'),
      api.get('/budget-actuals'),
      api.get('/projects'),
    ])
      .then(([k, b, p]) => {
        setKpis(k.data);
        setBudget(b.data.slice(0, 8));
        setProjects(p.data);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const chartData = budget?.map(p => ({
    name: p.projectName.split(' ').slice(0, 2).join(' '),
    Budget: p.budgeted,
    Spent: p.actual,
  }));

  const allDates = projects?.flatMap(p => [new Date(p.startDate), new Date(p.endDate)]);
  const minDate = allDates?.length ? new Date(Math.min(...allDates)) : new Date();
  const maxDate = allDates?.length ? new Date(Math.max(...allDates)) : new Date();
  const totalDays = Math.max(1, (maxDate - minDate) / 86400000);

  const handleExport = () => {
    window.open('/api/reports/export?type=projects&format=csv', '_blank');
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Construction Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Live project data — Procore + MS365 integration</p>
        </div>
        <button onClick={handleExport} className="btn-secondary flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis?.map(kpi => {
          const Icon = kpiIcons[kpi.label] || DollarSign;
          const colorCls = kpiColors[kpi.label] || 'text-gray-600 bg-gray-100';
          return (
            <Card key={kpi.id}>
              <CardBody>
                <div className="flex items-start justify-between">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorCls}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <TrendIcon trend={kpi.trend} />
                </div>
                <div className="mt-4">
                  <p className="text-3xl font-bold text-gray-900">
                    {kpi.unit === 'M' ? `$${kpi.value}M` : kpi.value}
                  </p>
                  <p className="text-sm font-medium text-gray-700 mt-1">{kpi.label}</p>
                  {kpi.detail && <p className="text-xs text-gray-500 mt-0.5">{kpi.detail}</p>}
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardBody>
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Budget vs Actuals by Project</h2>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chartData} margin={{ top: 0, right: 20, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#6b7280' }}
                angle={-35}
                textAnchor="end"
                interval={0}
                height={70}
              />
              <YAxis
                tickFormatter={v => `$${(v / 1000000).toFixed(0)}M`}
                tick={{ fontSize: 11, fill: '#6b7280' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '16px' }} />
              <Bar dataKey="Budget" fill="#bfdbfe" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Spent" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Project Timeline</h2>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-primary-500 inline-block" /> Active</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" /> Completed</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-amber-400 inline-block" /> Planning</span>
              <span className="flex items-center gap-1.5"><span className="w-0.5 h-3 bg-red-400 inline-block" /> Today</span>
            </div>
          </div>
          <div className="space-y-1">
            {projects?.map(p => (
              <GanttRow key={p.id} project={p} minDate={minDate} totalDays={totalDays} />
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
