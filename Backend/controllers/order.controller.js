//1.first place the order then
//2.verify the order then
//3.user order from frontend then
//4.get list of all the order then
//5.update status of the order
import Order from "../models/order.model.js";
import User from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import Stripe from "stripe";
import { STRIPE_SECRET_KEY, CORS_ORIGIN } from "../config.js";

const stripe = new Stripe(STRIPE_SECRET_KEY);

const placeOrder = asyncHandler(async (req, res) => {
    try {
        console.log("req.user:", req.user);
        const userId = req.user._id;
        const newOrder = new Order({
            userId,
            items: req.body.items,
            amount: req.body.amount,
            address: req.body.address,
        });

        await newOrder.save();

        await User.findByIdAndUpdate(userId, { cartData: {} });

        const line_items = req.body.items.map((item) => ({
            price_data: {
                currency: "inr",
                product_data: { name: item.name },
                unit_amount: item.price * 100,
            },
            quantity: item.quantity,
        }));

        line_items.push({
            price_data: {
                currency: "inr",
                product_data: { name: "Delivery Charges" },
                unit_amount: 200, 
            },
            quantity: 1,
        });

        const session = await stripe.checkout.sessions.create({
            line_items,
            mode: "payment",
            success_url: `${process.env.CORS_ORIGIN}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${process.env.CORS_ORIGIN}/verify?success=false&orderId=${newOrder._id}`,
        });

        return res
        .status(201)
        .json(new ApiResponse(201, { url: session.url }, "Order placed & Stripe session created"));
    } catch (error) {
        console.error("placeOrder error:", error);
        throw new ApiError(500, "Something went wrong while placing order");
    }
});

const verifyOrder = asyncHandler(async (req, res) => {
    const { orderId, success } = req.body;

    try {
        if (success === "true") {
            await Order.findByIdAndUpdate(orderId, { payment: true });
            return res.status(201).json(new ApiResponse(200, {}, "Order has been paid"));
        } else {
            await Order.findByIdAndDelete(orderId);
            return res.status(402).json(new ApiResponse(402, {}, "Order not paid"));
        }
    } catch (error) {
        console.log(error);
        throw new ApiError(400, "Error while verifying order");
    }
});

const userOrders = asyncHandler(async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.body.userId });
        return res.status(201).json(new ApiResponse(200, orders, "User orders fetched"));
    } catch (error) {
        console.log(error);
        throw new ApiError(400, "Error while fetching user orders");
    }
});

const listOrders = asyncHandler(async (req, res) => {
    try {
        const orders = await Order.find({});
        return res.status(201).json(new ApiResponse(200, orders, "All orders fetched"));
    } catch (error) {
        console.log(error);
        throw new ApiError(400, "Error while listing all orders");
    }
});

export { placeOrder, verifyOrder, userOrders, listOrders };
