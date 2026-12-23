'use client';
import Records from '@/components/Records';
import { patientFields, conditionFilter } from '@/lib/fields';

export default function Patients() {
  return (
    <>
      <h1>Patients</h1>
      <Records path="/patients" noun="patient" fields={patientFields} canEdit canDelete
        filters={[conditionFilter, { name: 'gender', label: 'All genders', options: ['Female', 'Male', 'Other'] }]}
        row={(p) => (<><b>{p.name}</b><small>{p.condition}, {p.gender}, age {p.age}, {p.phone}</small><small>Doctor: {p.doctor?.name}</small></>)} />
    </>
  );
}
