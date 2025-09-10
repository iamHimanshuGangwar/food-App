import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from "stripe";
import dotenv from "dotenv";

dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// 🛒 Place Order
const placeOrder = async (req, res) => {
  const frontend_url = process.env.CLIENT_URL || "http://localhost:5173";

  try {
    const { userId, items, amount, address } = req.body;

    // Validate request data
    if (!userId || !items || items.length === 0 || !amount || !address) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid order data" });
    }

    // Save new order
    const newOrder = new orderModel({
      userId,
      items,
      amount,
      address,
      payment: false, // default status
    });
    await newOrder.save();

    // Clear user's cart
    await userModel.findByIdAndUpdate(userId, { cartData: {} });

    // Prepare Stripe line items
    const line_items = items.map((item) => ({
      price_data: {
        currency: "inr",
        product_data: {
          name: item.name,
        },
        unit_amount: item.price * 1000,
      },
      quantity: item.quantity,
    }));

    // Add delivery charges
    line_items.push({
      price_data: {
        currency: "inr",
        product_data: {
          name: "Delivery Charges",
        },
        unit_amount: 2000,
      },
      quantity: 1,
    });

    // Create Stripe Checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
      cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`,
    });

    res.json({ success: true, session_url: session.url });
  } catch (error) {
    console.error("Error in placeOrder:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to process the order" });
  }
};

// ✅ Verify Order
const verifyOrder = async (req, res) => {
  const { orderId, success } = req.body;

  try {
    if (!orderId) {
      return res
        .status(400)
        .json({ success: false, message: "Missing orderId" });
    }

    const paymentStatus = success === "true";

    // Update payment status in DB
    await orderModel.findByIdAndUpdate(orderId, { payment: paymentStatus });

    if (paymentStatus) {
      res.json({ success: true, message: "Payment successful", orderId });
    } else {
      res.json({ success: false, message: "Payment failed", orderId });
    }
  } catch (error) {
    console.error("Error in verifyOrder:", error);
    res
      .status(500)
      .json({ success: false, message: "Error verifying order" });
  }
};

export { placeOrder, verifyOrder };
