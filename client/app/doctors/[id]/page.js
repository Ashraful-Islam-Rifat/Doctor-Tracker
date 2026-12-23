'use client';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Records from '@/components/Records';
import { api } from '@/lib/api';
import { patientFields, conditionFilter } from '@/lib/fields';

export default function DoctorPatients() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api(`/doctors/${id}`).then(setDoctor).catch((e) => setError(e.message)); }, [id]);
  if (!doctor) return <p className={error ? 'error' : 'note'}>{error || 'Loading…'}</p>;
  return (
    <>
      <h1>{doctor.name}’s patients</h1>
      <Records path="/patients" noun="patient" fields={patientFields} filters={[conditionFilter]} fixed={{ doctor: id }} canAdd canDelete
        row={(p) => (<><b>{p.name}</b><small>{p.condition}, {p.gender}, age {p.age}, {p.phone}</small></>)} />
    </>
  );
}
