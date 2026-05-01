import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Supplier from "../models/Supplier.js";
import { buildWhatsAppOrderMessage } from "../utils/whatsappMessage.js";

export const createOrder = async (req, res, next) => {
  try {
    const { items, paymentType = "cash", paidAmount = 0 } = req.body;

    if (!items || items.length === 0) {
      res.status(400);
      throw new Error("Order items are required");
    }

    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      const supplier = await Supplier.findById(item.supplierId);

      if (!product) {
        res.status(404);
        throw new Error(`Product not found: ${item.productId}`);
      }

      if (!supplier) {
        res.status(404);
        throw new Error(`Supplier not found: ${item.supplierId}`);
      }

      const supplierPrice = product.suppliers.find(
        (entry) => entry.supplier.toString() === supplier._id.toString(),
      );

      if (!supplierPrice) {
        res.status(400);
        throw new Error(`${supplier.name} does not supply ${product.name}`);
      }

      const quantity = Number(item.quantity || supplierPrice.minOrder || 1);
      const lineTotal = supplierPrice.price * quantity;

      orderItems.push({
        product: product._id,
        productName: product.name,
        supplier: supplier._id,
        supplierName: supplier.name,
        price: supplierPrice.price,
        quantity,
        lineTotal,
      });
    }

    const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const dueAmount = Math.max(0, subtotal - Number(paidAmount));

    const order = await Order.create({
      retailer: req.user._id,
      retailerName: req.user.name,
      retailerPhone: req.user.phone,
      retailerBusinessName: req.user.businessName,
      retailerArea: req.user.area,
      items: orderItems,
      subtotal,
      paymentType,
      paidAmount,
      dueAmount,
    });

    order.whatsappMessage = buildWhatsAppOrderMessage(order);
    await order.save();

    res.status(201).json({
      success: true,
      order,
      whatsappText: encodeURIComponent(order.whatsappMessage),
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      retailer: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getSupplierOrders = async (req, res, next) => {
  try {
    const suppliers = await Supplier.find({ owner: req.user._id }).select(
      "_id",
    );

    const supplierIds = suppliers.map((supplier) => supplier._id);

    const orders = await Order.find({
      "items.supplier": { $in: supplierIds },
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate("retailer", "name email phone businessName area")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatus = [
      "pending",
      "confirmed",
      "processing",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatus.includes(status)) {
      res.status(400);
      throw new Error("Invalid order status");
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error("Order not found");
    }

    order.status = status;
    order.whatsappMessage = buildWhatsAppOrderMessage(order);

    await order.save();

    res.json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};
