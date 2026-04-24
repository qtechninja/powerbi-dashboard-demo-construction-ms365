import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, TrendingUp, TrendingDown } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  Cell,
} from 'recharts';
import { api } from '../lib/api';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import { Card, CardBody } from '../components/ui/Card';
import { Select } from '../components/ui/Input';

const fmt = (v) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);

const fmtCompact = (v) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(v);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-900 mb-2">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {fmtCompact(p.value)}
        </p>
      ))}
      {payload.length === 2 && (
        <p className={`mt-1 font-medium ${payload[1].value > payload[0].value ? 'text-red-600' : 'text-emerald-600'}`}>
          Variance: {fmtCompact(payload[1].value - payload[0].value)}
        </p>
      )}
    </div>
  );
};

export default function FinancialPage() {
  const [searchParams] = useSearchParams();
  const [projects, setProjects] = useState(null);
  const [selectedId, setSelectedId] = useState(searchParams.get('projectId') || '');
  const [costs, setCosts] = useState(null);
  const [overview, setOverview] = useState(null);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingCosts, setLoadingCosts] = useState(false);
  const [error, setError] = useState(null);
  const [costsError, setCostsError] = useState(null);

  useEffect(() => {
    Promise.all([api.get('/projects'), api.get('/budget-actuals')])
      .then(([p, b]) => {
        setProjects(p.data);
        setOverview(b.data);
        if (!selectedId && p.data.length > 0) setSelectedId(String(p.data[0].id));
      })
      .catch(e => setError(e.message))
      .finally(() => setLoadingProjects(false));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoadingCosts(true);
    setCostsError(null);
    api.get(`/projects/${selectedId}/costs`)
      .then(r => setCosts(r.data))
      .catch(e => setCostsError(e.message))
      .finally(() => setLoadingCosts(false));
  }, [selectedId]);

  const handleExport = () => {
    const url = selectedId
      ? `/api/reports/export?type=costs&format=csv`
      : `/api/reports/export?type=projects&format=csv`;
    window.open(url, '_blank');
  };

  if (loadingProjects) return <LoadingSpinner text="Loading financial data..." />;
  if (error) return <ErrorState message={error} />;

  const selectedProject = projects?.find(p => String(p.id) === String(selectedId));
  const overviewData = overview?.map(p => ({
    name: p.projectName.split(' ').slice(0, 2).join(' '),
    Budget: p.budgeted,
    Spent: p.actual,
  }));

  const costChartData = costs?.map(c => ({
    name: c.costCode,
    description: c.description,
    Budgeted: c.budgeted,
    Actual: c.actual,
  }));

  const totalBudgeted = costs?.reduce((s, c) => s + c.budgeted, 0) || 0;
  const totalActual = costs?.reduce((s, c) => s + c.actual, 0) || 0;
  const variance = totalActual - totalBudgeted;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Financial Analysis</h1>
          <p className="text-sm text-gray-500 mt-1">Budget vs actuals with cost code drill-down</p>
        </div>
        <button onClick={handleExport} className="btn-secondary flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <Card>
        <CardBody>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Portfolio Budget vs Actuals</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={overviewData} margin={{ top: 0, right: 20, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} angle={-35} textAnchor="end" interval={0} height={70} />
              <YAxis tickFormatter={v => `$${(v / 1000000).toFixed(0)}M`} tick={{ fontSize: 11, fill: '#6b7280' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '16px' }} />
              <Bar dataKey="Budget" fill="#bfdbfe" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Spent" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardBody>
      </Card>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Cost Code Breakdown</h2>
          <div className="w-72">
            <Select value={selectedId} onChange={e => setSelectedId(e.target.value)}>
              {projects?.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </Select>
          </div>
        </div>

        {selectedProject && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardBody className="py-4">
                <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Total Budget</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{fmt(totalBudgeted)}</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="py-4">
                <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Total Actual</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{fmt(totalActual)}</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="py-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Variance</p>
                  {variance > 0
                    ? <TrendingUp className="w-4 h-4 text-red-500" />
                    : <TrendingDown className="w-4 h-4 text-emerald-500" />}
                </div>
                <p className={`text-xl font-bold mt-1 ${variance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {variance > 0 ? '+' : ''}{fmt(variance)}
                </p>
              </CardBody>
            </Card>
          </div>
        )}

        {loadingCosts ? (
          <LoadingSpinner />
        ) : costsError ? (
          <ErrorState message={costsError} />
        ) : costs?.length === 0 ? (
          <EmptyState title="No cost entries" description="No cost data for this project yet." />
        ) : (
          <div className="space-y-6">
            {costChartData && (
              <Card>
                <CardBody>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={costChartData} margin={{ top: 0, right: 20, left: 20, bottom: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} />
                      <YAxis tickFormatter={v => `$${(v / 1000000).toFixed(1)}M`} tick={{ fontSize: 11, fill: '#6b7280' }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />
                      <Bar dataKey="Budgeted" fill="#bfdbfe" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Actual" radius={[4, 4, 0, 0]}>
                        {costChartData.map((entry, i) => (
                          <Cell
                            key={i}
                            fill={entry.Actual > entry.Budgeted ? '#ef4444' : '#2563eb'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardBody>
              </Card>
            )}

            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Cost Code</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Description</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">Budgeted</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">Actual</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">Variance</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {costs.map((c, i) => (
                      <tr key={c.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} hover:bg-primary-50/30 transition-colors`}>
                        <td className="px-4 py-3 font-mono text-xs text-gray-700 font-medium">{c.costCode}</td>
                        <td className="px-4 py-3 text-gray-700">{c.description}</td>
                        <td className="px-4 py-3 text-right text-gray-900">{fmt(c.budgeted)}</td>
                        <td className="px-4 py-3 text-right text-gray-900">{fmt(c.actual)}</td>
                        <td className={`px-4 py-3 text-right font-medium ${c.variance > 0 ? 'text-red-600' : c.variance < 0 ? 'text-emerald-600' : 'text-gray-500'}`}>
                          {c.variance > 0 ? '+' : ''}{fmt(c.variance)}
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{c.date}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-100 border-t-2 border-gray-300 font-semibold">
                      <td className="px-4 py-3 text-sm text-gray-900" colSpan={2}>Total</td>
                      <td className="px-4 py-3 text-right text-gray-900">{fmt(totalBudgeted)}</td>
                      <td className="px-4 py-3 text-right text-gray-900">{fmt(totalActual)}</td>
                      <td className={`px-4 py-3 text-right ${variance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        {variance > 0 ? '+' : ''}{fmt(variance)}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
