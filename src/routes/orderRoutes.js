import express from "express";
import {
  createOrder,
  getAllOrders,
  getMyOrders,
  getSupplierOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { authorize, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, authorize("retailer", "admin"), createOrder);

router.get("/my-orders", protect, authorize("retailer", "admin"), getMyOrders);

router.get(
  "/supplier-orders",
  protect,
  authorize("supplier", "admin"),
  getSupplierOrders,
);

router.get("/", protect, authorize("admin"), getAllOrders);

router.patch(
  "/:id/status",
  protect,
  authorize("supplier", "admin"),
  updateOrderStatus,
);

export default router;
