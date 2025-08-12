import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        cartData: { type: Object, default: {} }
    },
    { minimize: false, timestamps: true } 
);

// Check if model already exists or create a new one
const userModel = mongoose.models.User || mongoose.model('User', userSchema);

export default userModel;
