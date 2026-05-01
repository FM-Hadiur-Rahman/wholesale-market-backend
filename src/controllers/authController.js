import User from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";

const sendAuthResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      businessName: user.businessName,
      businessType: user.businessType,
      area: user.area,
      isVerified: user.isVerified,
    },
  });
};

export const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role,
      businessName,
      businessType,
      area,
    } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      res.status(400);
      throw new Error("User already exists with this email");
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      role,
      businessName,
      businessType,
      area,
      isVerified: role === "retailer",
    });

    sendAuthResponse(user, 201, res);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    if (!user.isActive) {
      res.status(403);
      throw new Error("Your account is inactive");
    }

    sendAuthResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
};
