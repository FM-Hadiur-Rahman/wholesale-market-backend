import mongoose from "mongoose";

const productSupplierSchema = new mongoose.Schema(
  {
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    stockStatus: {
      type: String,
      enum: ["available", "low_stock", "out_of_stock"],
      default: "available",
    },

    deliveryTime: {
      type: String,
      default: "Same day",
    },

    minOrder: {
      type: Number,
      default: 1,
    },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Pharmaceuticals",
        "Stationery",
        "Beauty",
        "Tiles",
        "Grocery",
        "Hardware",
      ],
    },

    image: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=1200&auto=format&fit=crop",
    },

    unit: {
      type: String,
      default: "Box",
    },

    mrp: {
      type: Number,
      default: 0,
    },

    description: {
      type: String,
      default: "",
    },

    suppliers: [productSupplierSchema],

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

productSchema.virtual("bestPrice").get(function () {
  if (!this.suppliers?.length) return 0;

  return Math.min(...this.suppliers.map((item) => item.price));
});

productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

const Product = mongoose.model("Product", productSchema);

export default Product;
