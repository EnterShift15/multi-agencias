import mongoose, { Schema, Model } from 'mongoose';

export interface ISession {
  _id: string;
  userId: mongoose.Types.ObjectId;
  refreshToken: string;
  familyId: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    refreshToken: {
      type: String,
      required: [true, 'Refresh token is required'],
      unique: true,
    },
    familyId: {
      type: String,
      required: [true, 'Family ID is required'],
      index: true,
    },
    expiresAt: {
      type: Date,
      required: [true, 'Expiration date is required'],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

sessionSchema.index({ userId: 1, familyId: 1 });
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Session: Model<ISession> = mongoose.models.Session || mongoose.model<ISession>('Session', sessionSchema);

export default Session;
