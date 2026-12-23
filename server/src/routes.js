import { Router } from 'express';
import { Doctor, Patient } from './models.js';

const LIMIT = 10;
const TZ = 'Asia/Dhaka';

async function list(Model, query, allowed, populate) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const filter = {};
  const q = String(query.q ?? '').trim().toLowerCase();
  if (q) filter.keys = new RegExp('^' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  for (const k of allowed) if (query[k]) filter[k] = String(query[k]);
  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(`${query.from}T00:00:00+06:00`);
    if (query.to) filter.createdAt.$lte = new Date(`${query.to}T23:59:59.999+06:00`);
  }
  const find = Model.find(filter).sort({ createdAt: -1 }).skip((page - 1) * LIMIT).limit(LIMIT).lean();
  if (populate) find.populate(populate, 'name');
  const [items, total] = await Promise.all([find, Model.countDocuments(filter)]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / LIMIT)) };
}

const pick = (body = {}, keys) => Object.fromEntries(keys.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
const DOCTOR = ['name', 'specialization', 'hospital', 'phone', 'email'];
const PATIENT = ['name', 'age', 'gender', 'phone', 'condition'];
const missing = (res) => res.status(404).json({ message: 'Record not found' });

export const router = Router();

router.get('/doctors', async (req, res) => res.json(await list(Doctor, req.query, ['specialization'])));
router.post('/doctors', async (req, res) => res.status(201).json(await Doctor.create(pick(req.body, DOCTOR))));
router.get('/doctors/:id', async (req, res) => {
  const doc = await Doctor.findById(req.params.id).lean();
  doc ? res.json(doc) : missing(res);
});

router.get('/patients', async (req, res) =>
  res.json(await list(Patient, req.query, ['condition', 'gender', 'doctor'], 'doctor')));
router.post('/patients', async (req, res) => {
  if (!(await Doctor.exists({ _id: req.body?.doctor }))) return missing(res);
  res.status(201).json(await Patient.create(pick(req.body, [...PATIENT, 'doctor'])));
});
router.patch('/patients/:id', async (req, res) => {
  const p = await Patient.findById(req.params.id);
  if (!p) return missing(res);
  p.set(pick(req.body, PATIENT));
  res.json(await p.save());
});
router.delete('/patients/:id', async (req, res) =>
  (await Patient.findByIdAndDelete(req.params.id)) ? res.status(204).end() : missing(res));

router.get('/stats', async (req, res) => {
  const day = (ms) => new Date(ms).toLocaleDateString('en-CA', { timeZone: TZ });
  const days = Array.from({ length: 14 }, (_, i) => day(Date.now() - (13 - i) * 864e5));
  const [doctors, patients, perDoctor, conditions, daily] = await Promise.all([
    Doctor.countDocuments(),
    Patient.countDocuments(),
    Patient.aggregate([
      { $group: { _id: '$doctor', patients: { $sum: 1 } } },
      { $sort: { patients: -1 } },
      { $limit: 8 },
      { $lookup: { from: 'doctors', localField: '_id', foreignField: '_id', as: 'd' } },
      { $unwind: '$d' },
      { $project: { _id: 0, name: '$d.name', patients: 1 } },
    ]),
    Patient.aggregate([{ $group: { _id: '$condition', value: { $sum: 1 } } }]),
    Patient.aggregate([
      { $match: { createdAt: { $gte: new Date(`${days[0]}T00:00:00+06:00`) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TZ } }, n: { $sum: 1 } } },
    ]),
  ]);
  const byDay = Object.fromEntries(daily.map((d) => [d._id, d.n]));
  res.json({
    doctors, patients, perDoctor,
    conditions: conditions.map((c) => ({ name: c._id, value: c.value })),
    daily: days.map((d) => ({ date: d.slice(5), patients: byDay[d] ?? 0 })),
  });
});
