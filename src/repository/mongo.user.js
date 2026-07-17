import { User } from "../models/user.model.js";

const createUser = async (userData) => {
    const user = new User(userData);
    return await user.save();
};

const findUserByEmail = async (email) => {
    return await User.findOne({ email });
};

const findUserByEmailWithPassword = async (email) => {
    return await User.findOne({ email }).select("+password");
};

const findUserById = async (id) => {
    return await User.findById(id).populate("manager", "name email role");
};

const findAllUsers = async () => {
    return await User.find({}).populate("manager", "name email");
};

const findAllManagers = async () => {
    return await User.find({ role: "manager" }).select("name email");
};

const updateUser = async (id, updates) => {
    return await User.findByIdAndUpdate(id, updates, { new: true });
};

export default {
    createUser,
    findUserByEmail,
    findUserByEmailWithPassword,
    findUserById,
    findAllUsers,
    findAllManagers,
    updateUser,
};
