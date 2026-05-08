import EntityPage from '../../components/admin/EntityPage';

const columns = [
  { key: 'roomNumber', label: 'Room No.', render: (row) => <code className="text-primary-400 font-mono text-xs">{row.roomNumber}</code> },
  { key: 'name', label: 'Name' },
  { key: 'building', label: 'Building' },
  { key: 'floor', label: 'Floor' },
  { key: 'capacity', label: 'Capacity' },
  { key: 'roomType', label: 'Type', render: (row) => <span className="badge-draft">{row.roomType}</span> },
];

const formFields = [
  { name: 'name', label: 'Room Name', placeholder: 'Room 101', required: true },
  { name: 'roomNumber', label: 'Room Number/Code', placeholder: 'R101', required: true },
  { name: 'building', label: 'Building', placeholder: 'Academic Block A', required: true },
  { name: 'floor', label: 'Floor Number', type: 'number', min: 0, max: 20, required: true },
  { name: 'capacity', label: 'Capacity (students)', type: 'number', min: 1, max: 500, required: true },
  {
    name: 'roomType', label: 'Room Type', type: 'select', required: true,
    options: ['Classroom', 'Lab', 'Seminar', 'Auditorium', 'Tutorial'],
  },
];

const defaultValues = { name: '', roomNumber: '', building: '', floor: 0, capacity: 40, roomType: 'Classroom' };

export default function RoomsPage() {
  return <EntityPage endpoint="/rooms" title="Rooms" columns={columns} formFields={formFields} defaultValues={defaultValues} searchKey="name" />;
}
