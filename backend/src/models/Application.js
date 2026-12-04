import mongoose from 'mongoose';

export const APPLICATION_TYPES = ['job', 'internship'];
export const APPLICATION_STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];
export const WORK_MODES = ['onsite', 'remote', 'hybrid'];

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: APPLICATION_STATUSES, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
);

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: APPLICATION_TYPES, required: true },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    position: { type: String, required: true, trim: true, maxlength: 160 },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    workMode: { type: String, enum: WORK_MODES, default: 'onsite' },
    link: { type: String, trim: true, maxlength: 2048, default: '' },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    compensation: { type: String, trim: true, maxlength: 80, default: '' },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'applied' },
    appliedAt: { type: Date, default: null },
    history: { type: [historySchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.user;
        return ret;
      },
    },
  },
);

applicationSchema.index({ user: 1, updatedAt: -1 });
applicationSchema.index({ user: 1, status: 1 });

export const Application = mongoose.model('Application', applicationSchema);
