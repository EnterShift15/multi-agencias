import mongoose, { Schema, Model } from 'mongoose';

export enum PaymentMethod {
  MERCADOPAGO_SUBSCRIPTION = 'MERCADOPAGO_SUBSCRIPTION',
  MANUAL_CASH = 'MANUAL_CASH',
  MANUAL_TRANSFER = 'MANUAL_TRANSFER',
  TRIAL_CREDIT = 'TRIAL_CREDIT',
}

export interface IPayment {
  _id: string;
  agencyId: mongoose.Types.ObjectId;
  amount: number;
  currency: 'ARS' | 'USD';
  method: PaymentMethod;
  status: 'PAID' | 'PENDING' | 'FAILED';
  date: Date;
  isTrial?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    agencyId: {
      type: Schema.Types.ObjectId,
      ref: 'Agency',
      required: [true, 'Agency ID is required'],
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      enum: ['ARS', 'USD'],
      required: true,
    },
    method: {
      type: String,
      enum: Object.values(PaymentMethod),
      required: true,
    },
    status: {
      type: String,
      enum: ['PAID', 'PENDING', 'FAILED'],
      required: true,
      default: 'PENDING',
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    isTrial: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ agencyId: 1, date: -1 });
paymentSchema.index({ status: 1 });

const Payment: Model<IPayment> = mongoose.models.Payment || mongoose.model<IPayment>('Payment', paymentSchema);

export default Payment;
