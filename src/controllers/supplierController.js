import Supplier from "../models/Supplier.js";

export const getSuppliers = async (req, res, next) => {
  try {
    const suppliers = await Supplier.find({
      isActive: true,
    })
      .populate("owner", "name email phone businessName")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: suppliers.length,
      suppliers,
    });
  } catch (error) {
    next(error);
  }
};

export const getSupplierById = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id).populate(
      "owner",
      "name email phone businessName",
    );

    if (!supplier || !supplier.isActive) {
      res.status(404);
      throw new Error("Supplier not found");
    }

    res.json({
      success: true,
      supplier,
    });
  } catch (error) {
    next(error);
  }
};

export const createSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.create({
      owner: req.user._id,
      ...req.body,
    });

    res.status(201).json({
      success: true,
      supplier,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
      res.status(404);
      throw new Error("Supplier not found");
    }

    if (
      req.user.role !== "admin" &&
      supplier.owner.toString() !== req.user._id.toString()
    ) {
      res.status(403);
      throw new Error("You are not allowed to update this supplier");
    }

    Object.assign(supplier, req.body);
    await supplier.save();

    res.json({
      success: true,
      supplier,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
      res.status(404);
      throw new Error("Supplier not found");
    }

    if (
      req.user.role !== "admin" &&
      supplier.owner.toString() !== req.user._id.toString()
    ) {
      res.status(403);
      throw new Error("You are not allowed to delete this supplier");
    }

    supplier.isActive = false;
    await supplier.save();

    res.json({
      success: true,
      message: "Supplier deactivated successfully",
    });
  } catch (error) {
    next(error);
  }
};
