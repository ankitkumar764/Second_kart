import mongoose, { Document, Model, Schema, Types } from "mongoose";
import type { OrderStatus } from "@/types/order";

export interface IOrder extends Document {
  product: Types.ObjectId;
  buyer: Types.ObjectId;
  seller: Types.ObjectId;
  productTitle: string;
  productImage: string;
  price: number;
  location: string;
  status: OrderStatus;
  activeBuyerProduct?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    buyer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    seller: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    productTitle: {
      type: String,
      required: true,
      trim: true,
    },
    productImage: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["requested", "accepted", "rejected", "cancelled", "completed"],
      default: "requested",
    },
    activeBuyerProduct: {
      type: String,
      select: false,
    },
  },
  { timestamps: true }
);

OrderSchema.index({ activeBuyerProduct: 1 }, { unique: true, sparse: true });

const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;
