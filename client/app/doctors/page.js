'use client';
import Link from 'next/link';
import Records from '@/components/Records';
import { doctorFields, SPECIALIZATIONS } from '@/lib/fields';

export default function Doctors() {
  return (
    <>
      <h1>Doctors</h1>
      <Records path="/doctors" noun="doctor" fields={doctorFields} canAdd
        filters={[{ name: 'specialization', label: 'All specializations', options: SPECIALIZATIONS }]}
        row={(d) => (<><Link href={`/doctors/${d._id}`}>{d.name}</Link><small>{d.specialization}, {d.hospital}</small><small>{d.phone}, {d.email}</small></>)} />
    </>
  );
}
