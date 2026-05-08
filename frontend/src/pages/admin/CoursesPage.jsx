import EntityPage from '../../components/admin/EntityPage';

const columns = [
  { key: 'code', label: 'Code', render: (row) => <code className="text-primary-400 font-mono text-xs">{row.code}</code> },
  { key: 'name', label: 'Course Name' },
  { key: 'department', label: 'Department' },
  { key: 'creditHours', label: 'Credits' },
  { key: 'classesPerWeek', label: 'Classes/Week' },
  { key: 'courseType', label: 'Type', render: (row) => <span className="badge-draft">{row.courseType}</span> },
  { key: 'semester', label: 'Semester' },
];

const formFields = [
  { name: 'name', label: 'Course Name', placeholder: 'Data Structures', required: true },
  { name: 'code', label: 'Course Code', placeholder: 'CSE201', required: true },
  { name: 'department', label: 'Department', placeholder: 'CSE', required: true },
  { name: 'creditHours', label: 'Credit Hours', type: 'number', min: 1, max: 6, required: true },
  { name: 'classesPerWeek', label: 'Classes Per Week', type: 'number', min: 1, max: 7, required: true },
  {
    name: 'classDurationMinutes', label: 'Class Duration (minutes)', type: 'select', required: true,
    options: [{ value: 45, label: '45 min' }, { value: 60, label: '60 min' }, { value: 75, label: '75 min' }, { value: 90, label: '90 min' }, { value: 120, label: '120 min (Lab)' }],
  },
  {
    name: 'courseType', label: 'Course Type', type: 'select', required: true,
    options: ['Theory', 'Lab', 'Tutorial', 'Project'],
  },
  { name: 'semester', label: 'Semester', type: 'number', min: 1, max: 12, required: true },
  { name: 'description', label: 'Description (optional)', type: 'textarea', placeholder: 'Brief course description...' },
];

const defaultValues = {
  name: '', code: '', department: '', creditHours: 3, classesPerWeek: 3,
  classDurationMinutes: 60, courseType: 'Theory', semester: 1, description: '',
};

export default function CoursesPage() {
  return <EntityPage endpoint="/courses" title="Courses" columns={columns} formFields={formFields} defaultValues={defaultValues} />;
}
