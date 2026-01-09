import mongoose, { Schema, Model } from 'mongoose';

export enum EngineType {
  NAFTA = 'NAFTA',
  DIESEL = 'DIESEL',
  HYBRID = 'HYBRID',
  ELECTRIC = 'ELECTRIC',
  GAS = 'GAS',
}

export enum Transmission {
  MANUAL = 'MANUAL',
  AUTOMATIC = 'AUTOMATIC',
}

export enum Condition {
  NEW = 'NEW',
  USED = 'USED',
}

export enum PublishStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
}

export enum BusinessStatus {
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
  SOLD = 'SOLD',
}

export interface ICar {
  _id: string;
  agencyId: mongoose.Types.ObjectId;
  brand: string;
  model: string;
  year: number;
  km: number;
  engineType: EngineType;
  transmission: Transmission;
  condition: Condition;
  details: string;
  price: {
    amount: number;
    currency: 'ARS' | 'USD';
  };
  photos: { url: string }[];
  publish: {
    status: PublishStatus;
    web: boolean;
    ai: boolean;
  };
  businessStatus: BusinessStatus;
  features: string[];
  createdAt: Date;
  updatedAt: Date;
}

const carSchema = new Schema<ICar>(
  {
    agencyId: {
      type: Schema.Types.ObjectId,
      ref: 'Agency',
      required: [true, 'Agency ID is required'],
      index: true,
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
    },
    model: {
      type: String,
      required: [true, 'Model is required'],
      trim: true,
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: [1950, 'Year must be 1950 or later'],
      max: [new Date().getFullYear() + 1, 'Year cannot be more than next year'],
    },
    km: {
      type: Number,
      required: [true, 'Kilometers is required'],
      min: [0, 'Kilometers cannot be negative'],
    },
    engineType: {
      type: String,
      enum: Object.values(EngineType),
      required: true,
    },
    transmission: {
      type: String,
      enum: Object.values(Transmission),
      required: true,
    },
    condition: {
      type: String,
      enum: Object.values(Condition),
      required: true,
    },
    details: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      amount: {
        type: Number,
        required: true,
        min: [0, 'Price must be positive'],
      },
      currency: {
        type: String,
        enum: ['ARS', 'USD'],
        required: true,
      },
    },
    photos: [
      {
        url: {
          type: String,
          required: true,
        },
      },
    ],
    publish: {
      status: {
        type: String,
        enum: Object.values(PublishStatus),
        default: PublishStatus.DRAFT,
      },
      web: {
        type: Boolean,
        default: false,
      },
      ai: {
        type: Boolean,
        default: false,
      },
    },
    businessStatus: {
      type: String,
      enum: Object.values(BusinessStatus),
      default: BusinessStatus.AVAILABLE,
    },
    features: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

carSchema.index({ agencyId: 1, 'publish.status': 1 });
carSchema.index({ agencyId: 1, businessStatus: 1 });

const Car: Model<ICar> = mongoose.models.Car || mongoose.model<ICar>('Car', carSchema);

export default Car;
