import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";

import User from "../models/User.js";
import Supplier from "../models/Supplier.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

const pharmaImages = [
  "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?q=80&w=1200&auto=format&fit=crop",
];

const productNames = [
  ["Napa 500mg Tablet", "Pharmaceuticals", "Box", 320],
  ["Seclo 20mg Capsule", "Pharmaceuticals", "Box", 460],
  ["Ace Plus Tablet", "Pharmaceuticals", "Box", 360],
  ["Napa Extra Tablet", "Pharmaceuticals", "Box", 390],
  ["Histacin Tablet", "Pharmaceuticals", "Box", 240],
  ["DP 20 Tablet", "Pharmaceuticals", "Box", 450],
  ["Sergel 20mg Capsule", "Pharmaceuticals", "Box", 500],
  ["Monas 10mg Tablet", "Pharmaceuticals", "Box", 620],
  ["Surgical Mask Pack", "Pharmaceuticals", "Pack", 180],
  ["Hand Sanitizer Carton", "Pharmaceuticals", "Carton", 1450],
  ["Premium Office Notebook Pack", "Stationery", "Carton", 1100],
  ["Ball Pen Wholesale Pack", "Stationery", "Carton", 850],
  ["A4 Paper Ream Carton", "Stationery", "Carton", 2300],
  ["Salon Shampoo Wholesale Pack", "Beauty", "Carton", 2200],
  ["Face Wash Wholesale Pack", "Beauty", "Carton", 1800],
  ["Ceramic Floor Tiles", "Tiles", "Box", 1250],
  ["Wall Tiles Premium Box", "Tiles", "Box", 1450],
  ["Rice 25kg Wholesale Bag", "Grocery", "Bag", 1800],
  ["Cooking Oil Carton", "Grocery", "Carton", 2150],
  ["Hardware Tools Starter Pack", "Hardware", "Carton", 3500],
];

const seedData = async () => {
  try {
    await connectDB();

    await Order.deleteMany();
    await Product.deleteMany();
    await Supplier.deleteMany();
    await User.deleteMany();

    const admin = await User.create({
      name: "Admin User",
      email: "admin@bazaarlink.com",
      phone: "+8801700000000",
      password: "123456",
      role: "admin",
      businessName: "BazaarLink Admin",
      businessType: "other",
      area: "Dhaka",
      isVerified: true,
    });

    const retailerUsers = [];

    for (let i = 1; i <= 9; i++) {
      const retailer = await User.create({
        name: `Retailer Owner ${i}`,
        email: `retailer${i}@bazaarlink.com`,
        phone: `+88017111111${i}`,
        password: "123456",
        role: "retailer",
        businessName: `Retail Shop ${i}`,
        businessType: i % 2 === 0 ? "pharmacy" : "grocery",
        area: ["Mirpur", "Uttara", "Dhanmondi", "Banani", "Mohakhali"][i % 5],
        isVerified: true,
      });

      retailerUsers.push(retailer);
    }

    const supplierUsers = [];

    for (let i = 1; i <= 10; i++) {
      const supplierUser = await User.create({
        name: `Supplier Owner ${i}`,
        email: `supplier${i}@bazaarlink.com`,
        phone: `+88017222222${i}`,
        password: "123456",
        role: "supplier",
        businessName: `Wholesale Supplier ${i}`,
        businessType: i <= 5 ? "pharmacy" : "other",
        area: ["Tejgaon", "Mohakhali", "Motijheel", "Chawkbazar", "Gazipur"][
          i % 5
        ],
        isVerified: true,
      });

      supplierUsers.push(supplierUser);
    }

    const supplierNames = [
      "Rahman Pharma Distribution",
      "Medilink Wholesale",
      "Dhaka Medical Supply",
      "Chittagong Pharma Hub",
      "Square Trade House",
      "Motijheel Stationery Wholesale",
      "Capital Paper Mart",
      "BeautyLine Wholesale BD",
      "Dhaka Cosmetic Supply",
      "Bangla Hardware & Tiles",
      "Gazipur Grocery Supply",
      "North Bengal Wholesale",
      "Prime Pharma Agency",
      "Eastern Trade Mart",
      "Metro Distribution BD",
      "Green Life Medical Supply",
      "Uttara Wholesale Point",
      "Chawkbazar General Supply",
      "Smart Retail Supply",
      "B2B Dhaka Hub",
    ];

    const suppliers = [];

    for (let i = 0; i < 20; i++) {
      const owner = supplierUsers[i % supplierUsers.length];

      const supplier = await Supplier.create({
        owner: owner._id,
        name: supplierNames[i],
        phone: `+88018${String(10000000 + i)}`,
        whatsappNumber: `88018${String(10000000 + i)}`,
        area: owner.area,
        categories:
          i < 10
            ? ["Pharmaceuticals"]
            : ["Stationery", "Beauty", "Tiles", "Grocery", "Hardware"],
        isVerified: true,
      });

      suppliers.push(supplier);
    }

    const products = [];

    for (let i = 0; i < productNames.length; i++) {
      const [name, category, unit, mrp] = productNames[i];

      const supplierA = suppliers[i % suppliers.length];
      const supplierB = suppliers[(i + 3) % suppliers.length];
      const supplierC = suppliers[(i + 6) % suppliers.length];

      const basePrice = Math.round(mrp * 0.82);

      const product = await Product.create({
        name,
        category,
        image: pharmaImages[i % pharmaImages.length],
        unit,
        mrp,
        description: `${name} wholesale product for retailer ordering and supplier comparison.`,
        suppliers: [
          {
            supplier: supplierA._id,
            price: basePrice,
            stockStatus: "available",
            deliveryTime: "Same day",
            minOrder: category === "Pharmaceuticals" ? 10 : 3,
          },
          {
            supplier: supplierB._id,
            price: basePrice + 20,
            stockStatus: i % 4 === 0 ? "low_stock" : "available",
            deliveryTime: "Next day",
            minOrder: category === "Pharmaceuticals" ? 8 : 5,
          },
          {
            supplier: supplierC._id,
            price: basePrice + 35,
            stockStatus: "available",
            deliveryTime: "2 days",
            minOrder: category === "Pharmaceuticals" ? 12 : 4,
          },
        ],
      });

      products.push(product);
    }

    const statuses = ["pending", "confirmed", "processing", "delivered"];
    const paymentTypes = ["cash", "credit", "partial"];

    for (let i = 0; i < 20; i++) {
      const retailer = retailerUsers[i % retailerUsers.length];
      const productA = products[i % products.length];
      const productB = products[(i + 2) % products.length];

      const itemAConfig = productA.suppliers[0];
      const itemBConfig = productB.suppliers[1];

      const supplierA = suppliers.find(
        (s) => s._id.toString() === itemAConfig.supplier.toString(),
      );

      const supplierB = suppliers.find(
        (s) => s._id.toString() === itemBConfig.supplier.toString(),
      );

      const qtyA = itemAConfig.minOrder + i;
      const qtyB = itemBConfig.minOrder + 2;

      const lineTotalA = itemAConfig.price * qtyA;
      const lineTotalB = itemBConfig.price * qtyB;
      const subtotal = lineTotalA + lineTotalB;

      const paymentType = paymentTypes[i % paymentTypes.length];
      const paidAmount =
        paymentType === "cash"
          ? subtotal
          : paymentType === "partial"
            ? Math.round(subtotal * 0.4)
            : 0;

      await Order.create({
        retailer: retailer._id,
        retailerName: retailer.name,
        retailerPhone: retailer.phone,
        retailerBusinessName: retailer.businessName,
        retailerArea: retailer.area,
        items: [
          {
            product: productA._id,
            productName: productA.name,
            supplier: supplierA._id,
            supplierName: supplierA.name,
            price: itemAConfig.price,
            quantity: qtyA,
            lineTotal: lineTotalA,
          },
          {
            product: productB._id,
            productName: productB.name,
            supplier: supplierB._id,
            supplierName: supplierB.name,
            price: itemBConfig.price,
            quantity: qtyB,
            lineTotal: lineTotalB,
          },
        ],
        subtotal,
        paymentType,
        paidAmount,
        dueAmount: subtotal - paidAmount,
        status: statuses[i % statuses.length],
      });
    }

    console.log("✅ Seed completed successfully");
    console.log("Created:");
    console.log("- 1 admin");
    console.log("- 9 retailers");
    console.log("- 10 supplier users");
    console.log("- 20 suppliers");
    console.log("- 20 products");
    console.log("- 20 orders");
    console.log("");
    console.log("Admin: admin@bazaarlink.com / 123456");
    console.log("Retailer: retailer1@bazaarlink.com / 123456");
    console.log("Supplier: supplier1@bazaarlink.com / 123456");

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
};

seedData();
