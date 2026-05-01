import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Wholesale Market API health OK",
    timestamp: new Date().toISOString(),
  });
});

export default router;
