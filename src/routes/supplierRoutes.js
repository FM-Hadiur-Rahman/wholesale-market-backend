import express from "express";
import {
  createSupplier,
  deleteSupplier,
  getSupplierById,
  getSuppliers,
  updateSupplier,
} from "../controllers/supplierController.js";
import { authorize, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", getSuppliers);
router.get("/:id", getSupplierById);

router.post("/", protect, authorize("supplier", "admin"), createSupplier);
router.put("/:id", protect, authorize("supplier", "admin"), updateSupplier);
router.delete("/:id", protect, authorize("supplier", "admin"), deleteSupplier);

export default router;
