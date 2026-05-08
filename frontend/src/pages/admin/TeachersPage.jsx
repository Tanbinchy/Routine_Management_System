import EntityPage from '../../components/admin/EntityPage';

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'shortName', label: 'Initials' },
  { key: 'email', label: 'Email' },
  { key: 'department', label: 'Department' },
  { key: 'designation', label: 'Designation' },
  { key: 'maxWeeklyHours', label: 'Max Hrs/Week' },
  {
    key: 'isActive', label: 'Status',
    render: (row) => <span className={row.isActive ? 'badge-active' : 'badge-archived'}>{row.isActive ? 'Active' : 'Inactive'}</span>,
  },
];

const formFields = [
  { name: 'name', label: 'Full Name', placeholder: 'Dr. John Smith', required: true },
  { name: 'shortName', label: 'Initials / Short Name', placeholder: 'JS', required: true },
  { name: 'email', label: 'Email', type: 'email', placeholder: 'john@university.edu', required: true },
  { name: 'department', label: 'Department', placeholder: 'Computer Science', required: true },
  {
    name: 'designation', label: 'Designation', type: 'select', required: true,
    options: ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Adjunct'],
  },
  { name: 'maxWeeklyHours', label: 'Max Weekly Hours', type: 'number', placeholder: '20', min: 1, max: 40, required: true },
  { name: 'phone', label: 'Phone (optional)', placeholder: '+880...' },
];

const defaultValues = {
  name: '', shortName: '', email: '', department: '', designation: 'Lecturer', maxWeeklyHours: 20, phone: '',
};

export default function TeachersPage() {
  return <EntityPage endpoint="/teachers" title="Teachers" columns={columns} formFields={formFields} defaultValues={defaultValues} />;
}
