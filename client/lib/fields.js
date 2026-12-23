export const SPECIALIZATIONS = ['Cardiology', 'Dermatology', 'General medicine', 'Gynecology', 'Neurology', 'Orthopedics', 'Pediatrics'];
export const CONDITIONS = ['Stable', 'Recovering', 'Critical'];
export const COLORS = { Stable: '#23806a', Recovering: '#d18a1f', Critical: '#c2413b' };

export const doctorFields = [
  { name: 'name', label: 'Name' },
  { name: 'specialization', label: 'Specialization', options: SPECIALIZATIONS },
  { name: 'hospital', label: 'Hospital' },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'email', label: 'Email', type: 'email' },
];
export const patientFields = [
  { name: 'name', label: 'Name' },
  { name: 'age', label: 'Age', type: 'number' },
  { name: 'gender', label: 'Gender', options: ['Female', 'Male', 'Other'] },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'condition', label: 'Condition', options: CONDITIONS },
];
export const conditionFilter = { name: 'condition', label: 'All conditions', options: CONDITIONS };
