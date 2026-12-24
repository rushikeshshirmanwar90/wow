import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema({
  certificateId: { type: String, required: true, unique: true },
  application: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true,
    unique: true,
  },
  name: { type: String, required: true },
  domain: { type: String, required: true },
  months: { type: Number, required: true },
  startedAt: { type: Date, required: true },
  completedAt: { type: Date, required: true },
  issuedAt: { type: Date, required: true },
});

export const Certificate = mongoose.model('Certificate', certificateSchema);
