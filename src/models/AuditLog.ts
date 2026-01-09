import mongoose, { Schema, Model } from 'mongoose';

export interface IAuditLog {
  _id: string;
  action: string;
  details: string;
  userId: mongoose.Types.ObjectId | string;
  date: Date;
  type: 'INFO' | 'WARNING' | 'ERROR';
  createdAt: Date;
  updatedAt: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    action: {
      type: String,
      required: [true, 'Action is required'],
      trim: true,
    },
    details: {
      type: String,
      required: [true, 'Details are required'],
      trim: true,
    },
    userId: {
      type: Schema.Types.Mixed,
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    type: {
      type: String,
      enum: ['INFO', 'WARNING', 'ERROR'],
      default: 'INFO',
    },
  },
  {
    timestamps: true,
  }
);

auditLogSchema.index({ date: -1 });
auditLogSchema.index({ type: 1, date: -1 });

const AuditLog: Model<IAuditLog> = mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', auditLogSchema);

export default AuditLog;
