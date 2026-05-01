import express from "express";
import {
  createProduct,
  deleteProduct,
  getMySupplierProducts,
  getProductById,
  getProducts,
  updateMySupplierProduct,
  updateProduct,
} from "../controllers/productController.js";
import { authorize, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", getProducts);
router.get(
  "/supplier/my-products",
  protect,
  authorize("supplier", "admin"),
  getMySupplierProducts,
);

router.patch(
  "/supplier/my-products/:id",
  protect,
  authorize("supplier", "admin"),
  updateMySupplierProduct,
);
router.get("/:id", getProductById);

router.post("/", protect, authorize("supplier", "admin"), createProduct);
router.put("/:id", protect, authorize("supplier", "admin"), updateProduct);
router.delete("/:id", protect, authorize("supplier", "admin"), deleteProduct);

export default router;
