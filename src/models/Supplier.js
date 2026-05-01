import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    whatsappNumber: {
      type: String,
      required: true,
      trim: true,
    },

    area: {
      type: String,
      required: true,
      trim: true,
    },

    categories: [
      {
        type: String,
        enum: [
          "Pharmaceuticals",
          "Stationery",
          "Beauty",
          "Tiles",
          "Grocery",
          "Hardware",
        ],
      },
    ],

    deliveryNote: {
      type: String,
      default: "Delivery through supplier’s existing distribution system.",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

const Supplier = mongoose.model("Supplier", supplierSchema);

export default Supplier;
