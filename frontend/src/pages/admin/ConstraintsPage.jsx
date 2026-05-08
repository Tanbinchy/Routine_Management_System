import EntityPage from '../../components/admin/EntityPage';

const columns = [
  { key: 'name', label: 'Constraint Name' },
  {
    key: 'type', label: 'Type',
    render: (row) => <span className={row.type === 'hard' ? 'badge-hard' : 'badge-soft'}>{row.type}</span>,
  },
  { key: 'category', label: 'Category', render: (row) => <code className="text-xs text-gray-400">{row.category}</code> },
  { key: 'penaltyScore', label: 'Penalty Score' },
  { key: 'value', label: 'Value', render: (row) => row.value ?? '—' },
  {
    key: 'isActive', label: 'Status',
    render: (row) => <span className={row.isActive ? 'badge-active' : 'badge-archived'}>{row.isActive ? 'Active' : 'Disabled'}</span>,
  },
];

const CATEGORIES = [
  'teacher_overlap', 'room_overlap', 'batch_overlap', 'capacity_check',
  'max_daily_classes', 'max_weekly_hours', 'gap_minimization',
  'workload_balance', 'preferred_slots', 'consecutive_classes',
  'lab_room_required', 'custom',
];

const formFields = [
  { name: 'name', label: 'Constraint Name', placeholder: 'No Teacher Overlap', required: true },
  { name: 'type', label: 'Type', type: 'select', required: true, options: ['hard', 'soft'] },
  { name: 'category', label: 'Category', type: 'select', required: true, options: CATEGORIES },
  { name: 'penaltyScore', label: 'Penalty Score (1–100)', type: 'number', min: 1, max: 100, required: true },
  { name: 'value', label: 'Value (e.g. 5 for max 5 classes/day)', type: 'number', placeholder: 'Leave empty if not needed' },
  { name: 'description', label: 'Description', type: 'textarea', placeholder: 'What does this constraint do?' },
];

const defaultValues = { name: '', type: 'soft', category: 'gap_minimization', penaltyScore: 10, value: '', description: '' };

export default function ConstraintsPage() {
  return <EntityPage endpoint="/constraints" title="Constraints" columns={columns} formFields={formFields} defaultValues={defaultValues} />;
}
