import mongoose, { type HydratedDocument, type Model, Schema } from 'mongoose';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export interface IProduct {
  sku: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  minStock: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProductVirtuals {
  formattedPrice: string;
  isLowStock: boolean;
}

export type ProductModel = Model<
  IProduct,
  Record<string, never>,
  Record<string, never>,
  IProductVirtuals
>;

export type ProductDocument = HydratedDocument<
  IProduct,
  Record<string, never>,
  Record<string, never>,
  IProductVirtuals
>;

const productSchema = new Schema<
  IProduct,
  ProductModel,
  Record<string, never>,
  Record<string, never>,
  IProductVirtuals
>(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      validate: {
        validator: (value: number): boolean => value > 0,
        message: 'Price must be greater than zero.',
      },
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be an integer.',
      },
    },
    minStock: {
      type: Number,
      required: true,
      default: 5,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Minimum stock must be an integer.',
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

productSchema.virtual('formattedPrice').get(function (this: IProduct): string {
  return brlFormatter.format(this.price);
});

productSchema.virtual('isLowStock').get(function (this: IProduct): boolean {
  return this.quantity <= this.minStock;
});

export const Product: ProductModel =
  (mongoose.models.Product as ProductModel | undefined) ??
  mongoose.model<IProduct, ProductModel>('Product', productSchema);
