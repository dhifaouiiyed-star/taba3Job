import mongoose from 'mongoose';
import { Application, APPLICATION_STATUSES, APPLICATION_TYPES } from '../models/Application.js';
import { HttpError } from '../utils/HttpError.js';

const SORTS = {
  recent: { updatedAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  company: { company: 1, _id: 1 },
  applied: { appliedAt: -1, _id: -1 },
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function ownedFilter(req) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw HttpError.notFound('Application not found');
  return { _id: id, user: req.user._id };
}

export async function listApplications(req, res) {
  const { status, type, q, sort, page, limit } = req.validated.query;

  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (type) filter.type = type;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ company: rx }, { position: rx }, { location: rx }];
  }

  const [items, total] = await Promise.all([
    Application.find(filter)
      .collation({ locale: 'en', strength: 2 })
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)), limit });
}

export async function getStats(req, res) {
  const [byStatus, byType] = await Promise.all([
    Application.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
    ]),
  ]);

  const status = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0]));
  byStatus.forEach(({ _id, count }) => { status[_id] = count; });
  const type = Object.fromEntries(APPLICATION_TYPES.map((t) => [t, 0]));
  byType.forEach(({ _id, count }) => { type[_id] = count; });

  const total = Object.values(status).reduce((a, b) => a + b, 0);
  res.json({ total, status, type });
}

export async function getApplication(req, res) {
  const app = await Application.findOne(ownedFilter(req));
  if (!app) throw HttpError.notFound('Application not found');
  res.json({ application: app });
}

export async function createApplication(req, res) {
  const data = req.validated.body;
  const application = await Application.create({
    ...data,
    appliedAt: data.appliedAt ?? (data.status !== 'wishlist' ? new Date() : null),
    user: req.user._id,
    history: [{ status: data.status, at: new Date() }],
  });
  res.status(201).json({ application });
}

export async function updateApplication(req, res) {
  const application = await Application.findOne(ownedFilter(req));
  if (!application) throw HttpError.notFound('Application not found');

  const updates = req.validated.body;
  const statusChanged = updates.status && updates.status !== application.status;

  application.set(updates);
  if (statusChanged) {
    application.history.push({ status: updates.status, at: new Date() });
    if (updates.status === 'applied' && !application.appliedAt && !('appliedAt' in updates)) {
      application.appliedAt = new Date();
    }
  }

  await application.save();
  res.json({ application });
}

export async function deleteApplication(req, res) {
  const result = await Application.deleteOne(ownedFilter(req));
  if (result.deletedCount === 0) throw HttpError.notFound('Application not found');
  res.status(204).end();
}
