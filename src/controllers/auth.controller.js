import authService from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    maxAge: 60 * 60 * 1000,
};

const register = asyncHandler(async (req, res) => {
    const accessToken = await authService.register(req.body);
    res.cookie("token", accessToken, cookieOptions);
    res.success(201, "Registered Successfully.");
});

const login = asyncHandler(async (req, res) => {
    const accessToken = await authService.login(req.body);
    res.cookie("token", accessToken, cookieOptions);
    res.success(200, "LoggedIn Successfully.");
});

const getUser = asyncHandler(async (req, res) => {
    const userId = req.user.id || req.user._id;
    const user = await authService.getUser(userId);
    res.success(200, "User Fetched Successfully", user);
});


const logout = asyncHandler(async (req, res) => {
    const userId = req.user.id || req.user._id;

    await authService.logout(userId);

    res.clearCookie("token", cookieOptions);

    res.success(200, "Logged Out Successfully.");
});

const getManagers = asyncHandler(async (req, res) => {
    const managers = await authService.getManagers();
    res.success(200, "Managers Fetched Successfully", managers);
});

const getAllUsers = asyncHandler(async (req, res) => {
    const users = await authService.getAllUsers();
    res.success(200, "All Users Fetched Successfully", users);
});

export default {
    register,
    login,
    getUser,
    logout,
    getManagers,
    getAllUsers,
};
