import bcrypt from "bcrypt";
import MongoUserRepository from "../repository/mongo.user.js";
import { AppError } from "../utils/error.utils.js";
import { generateAccessToken } from "../utils/token.utils.js";

const register = async (userData) => {
    const existingUser = await MongoUserRepository.findUserByEmail(userData.email);
    if (existingUser) throw new AppError(400, "Email already registered");

    const newUser = await MongoUserRepository.createUser(userData);
    if (!newUser) throw new AppError(500, "Registration Failed.");

    return generateAccessToken(newUser._id);
};

const login = async (userData) => {
    const { email, password } = userData;
    if (!email || !password) {
        throw new AppError(400, "Email and password are required");
    }

    const user = await MongoUserRepository.findUserByEmailWithPassword(email);
    if (!user) throw new AppError(400, "Invalid email or password");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new AppError(400, "Invalid email or password");

    return generateAccessToken(user._id);
};

const getUser = async (userId) => {
    const user = await MongoUserRepository.findUserById(userId);
    if (!user) throw new AppError(404, "User not found");
    return user;
};

const updateUser = async (userId, updates) => {
    const user = await MongoUserRepository.updateUser(userId, updates);
    if (!user) throw new AppError(404, "User not found");
    return user;
};

const logout = async () => true;

const getManagers = async () => {
    return await MongoUserRepository.findAllManagers();
};

const getAllUsers = async () => {
    return await MongoUserRepository.findAllUsers();
};

export default {
    register,
    login,
    getUser,
    updateUser,
    logout,
    getManagers,
    getAllUsers,
};
