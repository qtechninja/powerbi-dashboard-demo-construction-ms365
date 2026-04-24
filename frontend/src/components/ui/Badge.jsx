const variants = {
  active: 'badge-success',
  completed: 'badge-primary',
  planning: 'badge-warning',
  'on-hold': 'badge-danger',
  up: 'badge-danger',
  down: 'badge-success',
  stable: 'badge-primary',
  default: 'badge bg-gray-100 text-gray-700',
};

export default function Badge({ label, variant }) {
  const cls = variants[variant] || variants[label?.toLowerCase()] || variants.default;
  return <span className={cls}>{label}</span>;
}
