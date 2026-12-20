
import express from "express";
import mongoose from "mongoose";

import Food from "../models/Food.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All food routes require authentication
router.use(authMiddleware);

// Fields accepted from frontend
const allowedFields = [
  "name",
  "brand",
  "barcode",
  "category",
  "quantity",
  "unit",
  "purchaseDate",
  "expiryDate",
  "storageLocation",
  "notes",
  "consumed",
];

function pickAllowedFields(body = {}) {
  const result = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      result[field] = body[field];
    }
  }

  return result;
}

// GET: Fetch logged-in user's inventory
router.get("/", async (req, res) => {
  try {
    const foods = await Food.find({
      user: req.user.id,
    }).sort({ expiryDate: 1 });

    return res.status(200).json({
      success: true,
      count: foods.length,
      data: foods,
    });
  } catch (error) {
    console.error("Fetch foods error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not fetch food items.",
    });
  }
});

// POST: Add food
router.post("/", async (req, res) => {
  try {
    const foodData = pickAllowedFields(req.body);

    const food = await Food.create({
      ...foodData,
      user: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Food item added successfully.",
      data: food,
    });
  } catch (error) {
    console.error("Add food error:", error);

    return res.status(400).json({
      success: false,
      message: "Could not add food item. Check the entered details.",
    });
  }
});

// PUT: Update food
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food item ID.",
      });
    }

    const updates = pickAllowedFields(req.body);

    if (updates.quantity !== undefined) {
      updates.quantity = Number(updates.quantity);

      if (
        !Number.isFinite(updates.quantity) ||
        updates.quantity < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Quantity must be zero or greater.",
        });
      }

      if (updates.quantity === 0) {
        updates.consumed = true;
      }
    }

    const food = await Food.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Food item updated successfully.",
      data: food,
    });
  } catch (error) {
    console.error("Update food error:", error);

    return res.status(400).json({
      success: false,
      message: "Could not update food item.",
    });
  }
});

// DELETE: Delete food
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food item ID.",
      });
    }

    const food = await Food.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Food item deleted successfully.",
    });
  } catch (error) {
    console.error("Delete food error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not delete food item.",
    });
  }
});

// Health check
router.get("/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Food routes are working!",
  });
});

export default router;
