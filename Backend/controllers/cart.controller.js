import User from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const addToCart = asyncHandler(async (req, res) => {
    const { itemId } = req.body;
    const userId = req.user._id;

    if (!itemId) {
        return res.status(400).json({
            success: false,
            message: "itemId is required",
        });
    }

    let userData = await User.findById(userId);

    if (!userData) {
        return res.status(404).json({
            success: false,
            message: "User not found",
        });
    }

    if (!userData.cartData) {
        userData.cartData = {};
    }

    if (userData.cartData[itemId]) {
        userData.cartData[itemId] += 1;
    } 
    else {
        userData.cartData[itemId] = 1;
    }

    await userData.save();

    return res.status(200).json(
        new ApiResponse(200, userData.cartData, "Item added to cart")
    );
});

const removeFromCart = asyncHandler(async (req, res) => {
    const { itemId } = req.body;
    const userId = req.user._id;

    if (!itemId) {
        return res.status(400).json({
            success: false,
            message: "itemId is required",
        });
    }

    let userData = await User.findById(userId);

    if (!userData) {
        return res.status(404).json({
            success: false,
            message: "User not found",
        });
    }

    let cartData = userData.cartData;

    if (cartData[itemId] && cartData[itemId] > 0) {
        cartData[itemId] -= 1;
        if (cartData[itemId] === 0) {
            delete cartData[itemId];
        }
    }

    await userData.save();

    return res.status(200).json(
        new ApiResponse(200, userData.cartData, "Removed from cart successfully")
    );
});

const getCart = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    let userData = await User.findById(userId);

    if (!userData) {
        return res.status(404).json({
            success: false,
            message: "User not found",
        });
    }

    return res.status(200).json(
        new ApiResponse(200, userData.cartData, "Getting cart data successfully")
    );
});

export { 
    addToCart, 
    removeFromCart, 
    getCart
};