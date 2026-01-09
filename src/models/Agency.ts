import mongoose, { Schema, Model } from 'mongoose';

export enum BillingStatus {
  ACTIVE = 'ACTIVE',
  PAST_DUE = 'PAST_DUE',
  SUSPENDED = 'SUSPENDED',
}

export enum PlanType {
  MONTHLY = 'MONTHLY',
  ANNUAL = 'ANNUAL',
}

export interface IAgency {
  _id: string;
  name: string;
  slug: string;
  location: {
    address: string;
    city: string;
    province: string;
  };
  contacts: {
    phone: string;
    email: string;
    whatsapp: string;
  };
  isActive: boolean;
  plan: {
    type: PlanType;
    amount: number;
    currency: 'ARS' | 'USD';
  };
  billing: {
    status: BillingStatus;
    paidUntil: Date;
  };
  serviceApiKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

const agencySchema = new Schema<IAgency>(
  {
    name: {
      type: String,
      required: [true, 'Agency name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'],
    },
    location: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      province: { type: String, required: true },
    },
    contacts: {
      phone: { type: String, required: true },
      email: { type: String, required: true },
      whatsapp: { type: String, required: true },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    plan: {
      type: {
        type: String,
        enum: Object.values(PlanType),
        required: true,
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
    },
    billing: {
      status: {
        type: String,
        enum: Object.values(BillingStatus),
        default: BillingStatus.ACTIVE,
      },
      paidUntil: {
        type: Date,
        required: true,
      },
    },
    serviceApiKey: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  {
    timestamps: true,
  }
);

agencySchema.index({ slug: 1 }, { unique: true });
agencySchema.index({ 'billing.status': 1 });

const Agency: Model<IAgency> = mongoose.models.Agency || mongoose.model<IAgency>('Agency', agencySchema);

export default Agency;
