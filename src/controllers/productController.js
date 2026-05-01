import Product from "../models/Product.js";
import Supplier from "../models/Supplier.js";
export const getProducts = async (req, res, next) => {
  try {
    const { search = "", category = "All" } = req.query;

    const query = {
      isActive: true,
    };

    if (category !== "All") {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    const products = await Product.find(query)
      .populate(
        "suppliers.supplier",
        "name phone whatsappNumber area isVerified",
      )
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "suppliers.supplier",
      "name phone whatsappNumber area deliveryNote isVerified",
    );

    if (!product || !product.isActive) {
      res.status(404);
      throw new Error("Product not found");
    }

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);

    res.status(201).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    res.json({
      success: true,
      message: "Product deactivated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getMySupplierProducts = async (req, res, next) => {
  try {
    const mySuppliers = await Supplier.find({ owner: req.user._id }).select(
      "_id",
    );

    const supplierIds = mySuppliers.map((supplier) => supplier._id);

    const products = await Product.find({
      isActive: true,
      "suppliers.supplier": { $in: supplierIds },
    })
      .populate(
        "suppliers.supplier",
        "name phone whatsappNumber area isVerified",
      )
      .sort({ createdAt: -1 });

    const myProducts = products.map((product) => {
      const productObj = product.toObject();

      const mySupplierEntries = productObj.suppliers.filter((entry) =>
        supplierIds.some(
          (id) => id.toString() === entry.supplier._id.toString(),
        ),
      );

      const bestMarketPrice = Math.min(
        ...productObj.suppliers.map((entry) => entry.price),
      );

      return {
        ...productObj,
        suppliers: mySupplierEntries,
        bestMarketPrice,
        myPrice: mySupplierEntries[0]?.price || 0,
        myStockStatus: mySupplierEntries[0]?.stockStatus || "available",
        myMinOrder: mySupplierEntries[0]?.minOrder || 1,
        myDeliveryTime: mySupplierEntries[0]?.deliveryTime || "Same day",
      };
    });

    res.json({
      success: true,
      count: myProducts.length,
      products: myProducts,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMySupplierProduct = async (req, res, next) => {
  try {
    const { price, stockStatus, minOrder, deliveryTime } = req.body;

    const mySuppliers = await Supplier.find({ owner: req.user._id }).select(
      "_id",
    );
    const supplierIds = mySuppliers.map((supplier) => supplier._id.toString());

    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    const supplierEntry = product.suppliers.find((entry) =>
      supplierIds.includes(entry.supplier.toString()),
    );

    if (!supplierEntry) {
      res.status(403);
      throw new Error("You do not supply this product");
    }

    if (price !== undefined) supplierEntry.price = Number(price);
    if (stockStatus) supplierEntry.stockStatus = stockStatus;
    if (minOrder !== undefined) supplierEntry.minOrder = Number(minOrder);
    if (deliveryTime) supplierEntry.deliveryTime = deliveryTime;

    await product.save();

    const updatedProduct = await Product.findById(product._id).populate(
      "suppliers.supplier",
      "name phone whatsappNumber area isVerified",
    );

    res.json({
      success: true,
      product: updatedProduct,
    });
  } catch (error) {
    next(error);
  }
};
