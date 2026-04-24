import { useState, useEffect, useMemo } from 'react';
import { Search, ChevronUp, ChevronDown, ChevronsUpDown, Download, Eye, DollarSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import { Card, CardBody } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';

const fmt = (v) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(v);

function SortIcon({ field, sortField, sortDir }) {
  if (sortField !== field) return <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />;
  return sortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-primary-600" /> : <ChevronDown className="w-3.5 h-3.5 text-primary-600" />;
}

const COLUMNS = [
  { key: 'name', label: 'Project Name' },
  { key: 'contractor', label: 'Contractor' },
  { key: 'status', label: 'Status' },
  { key: 'startDate', label: 'Start Date' },
  { key: 'endDate', label: 'End Date' },
  { key: 'budgetTotal', label: 'Budget' },
  { key: 'spentToDate', label: 'Spent' },
  { key: 'completionPct', label: 'Completion' },
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    setError(null);
    api.get('/projects')
      .then(r => setProjects(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(() => {
    if (!projects) return [];
    return projects
      .filter(p => {
        const matchSearch = !search ||
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.contractor.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'all' || p.status === statusFilter;
        return matchSearch && matchStatus;
      })
      .sort((a, b) => {
        let av = a[sortField], bv = b[sortField];
        if (typeof av === 'string') av = av.toLowerCase();
        if (typeof bv === 'string') bv = bv.toLowerCase();
        if (av < bv) return sortDir === 'asc' ? -1 : 1;
        if (av > bv) return sortDir === 'asc' ? 1 : -1;
        return 0;
      });
  }, [projects, search, statusFilter, sortField, sortDir]);

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const handleExport = () => window.open('/api/reports/export?type=projects&format=csv', '_blank');

  if (loading) return <LoadingSpinner text="Loading projects..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-500 mt-1">{projects?.length} projects total</p>
        </div>
        <button onClick={handleExport} className="btn-secondary flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <Card>
        <CardBody className="pb-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="input-field pl-9"
                placeholder="Search projects or contractors..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <Select
              className="sm:w-44"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="planning">Planning</option>
              <option value="completed">Completed</option>
              <option value="on-hold">On Hold</option>
            </Select>
          </div>
        </CardBody>

        {filtered.length === 0 ? (
          <EmptyState title="No projects found" description="Try adjusting your search or filter" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-t border-gray-200 bg-gray-50">
                  {COLUMNS.map(col => (
                    <th
                      key={col.key}
                      className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide cursor-pointer hover:bg-gray-100 transition-colors select-none whitespace-nowrap"
                      onClick={() => toggleSort(col.key)}
                    >
                      <span className="flex items-center gap-1">
                        {col.label}
                        <SortIcon field={col.key} sortField={sortField} sortDir={sortDir} />
                      </span>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((p, i) => (
                  <tr key={p.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} hover:bg-primary-50/30 transition-colors`}>
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-xs">
                      <p className="truncate" title={p.name}>{p.name}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{p.contractor}</td>
                    <td className="px-4 py-3"><Badge label={p.status} variant={p.status} /></td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{p.startDate}</td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{p.endDate}</td>
                    <td className="px-4 py-3 text-gray-900 whitespace-nowrap font-medium">{fmt(p.budgetTotal)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={p.spentToDate > p.budgetTotal ? 'text-red-600 font-medium' : 'text-gray-900'}>
                        {fmt(p.spentToDate)}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${p.completionPct >= 100 ? 'bg-emerald-500' : p.completionPct >= 50 ? 'bg-primary-500' : 'bg-amber-400'}`}
                            style={{ width: `${Math.min(p.completionPct, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-600">{p.completionPct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/financial?projectId=${p.id}`)}
                          className="inline-flex items-center gap-1 text-xs text-primary-600 hover:text-primary-800 font-medium transition-colors"
                          title="View financials"
                        >
                          <DollarSign className="w-3.5 h-3.5" />
                          Costs
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-4 py-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
              <p className="text-xs text-gray-500">Showing {filtered.length} of {projects?.length} projects</p>
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span>
                  Total Budget: <span className="font-semibold text-gray-900">{fmt(filtered.reduce((s, p) => s + p.budgetTotal, 0))}</span>
                </span>
                <span>
                  Total Spent: <span className="font-semibold text-gray-900">{fmt(filtered.reduce((s, p) => s + p.spentToDate, 0))}</span>
                </span>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
