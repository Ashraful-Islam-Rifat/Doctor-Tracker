import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const text = { type: String, required: true, trim: true, maxlength: 100 };

export const User = model('User', new Schema({ email: { ...text, unique: true, lowercase: true }, password: text }));

// "keys" holds lowercase search terms, so prefix search can use an index
function searchable(schema, fields) {
  schema.add({ keys: { type: [String], select: false } });
  schema.pre('validate', function () {
    this.keys = fields.flatMap((f) => {
      const v = String(this[f] ?? '').toLowerCase().trim();
      return [v, ...v.split(/\s+/)];
    });
  });
  schema.index({ keys: 1 });
  schema.index({ createdAt: -1 });
}

const doctor = new Schema({
  name: text, specialization: text, hospital: text, phone: text,
  email: { ...text, unique: true, lowercase: true },
}, { timestamps: true });
searchable(doctor, ['name', 'specialization', 'hospital', 'phone', 'email']);
doctor.index({ specialization: 1, createdAt: -1 });

const patient = new Schema({
  doctor: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
  name: text, phone: text,
  age: { type: Number, required: true, min: 0, max: 130 },
  gender: { type: String, enum: ['Female', 'Male', 'Other'], required: true },
  condition: { type: String, enum: ['Stable', 'Recovering', 'Critical'], required: true },
}, { timestamps: true });
searchable(patient, ['name', 'phone']);
patient.index({ doctor: 1, createdAt: -1 });
patient.index({ condition: 1, createdAt: -1 });

export const Doctor = model('Doctor', doctor);
export const Patient = model('Patient', patient);
