const userModel = require("../models/user.model")
const bcrypt = require('bcryptjs');
const jwt= require('jsonwebtoken');
const blacklistTokenModel = require("../models/blacklist.model");
/*
    @name registerUserController
    @desc Register a new user
    @access Public
*/
async function registerUserController(req, res) {
    const { username, email, password } = req.body;
    if(!username || !email || !password) {
        return res.status(400).json({ message: "Please provide username, email, and password" });
    }
    const isUserExist = await userModel.findOne({ $or: [{ username }, { email }] });
    if(isUserExist) {
        return res.status(400).json({ message: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await userModel.create({
        username,
        email,
        password: hashedPassword
    });
    const token= jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.cookie('token', token,)
    return res.status(201).json({ message: "User registered successfully",
        user: { id: user._id, username: user.username, email: user.email }
     });
}

/**
 * @name loginUserController
 * @desc Login a user, expects email and password in the request body, returns a JWT token if successful
 * @access Public
 */
async function loginUserController(req, res) {
    const { email, password } = req.body;
    if(!email || !password) {
        return res.status(400).json({ message: "Please provide email and password" });
    }
    const user = await userModel.findOne({ email });
    if(!user) {
        return res.status(400).json({ message: "Invalid credentials" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch) {
        return res.status(400).json({ message: "Invalid credentials" });
    }
    const token= jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.cookie('token', token,
        {
            httpOnly: true
        }
    );
    return res.status(200).json({ message: "User logged in successfully", user: { id: user._id, username: user.username, email: user.email } });
}

/**
 * @name logoutUserController
 * @desc Logout a user by clearing the token cookie and adding token in blacklist
 * @access Public
 */
async function logoutUserController(req, res) {
    const token= req.cookies.token;
    if(token) {
        await blacklistTokenModel.create({ token });
    }
    res.clearCookie('token');
    return res.status(200).json({ message: "User logged out successfully" });
}

/**
 * @name getMeUserController
 * @desc Get the current logged-in user details
 * @access Private
 */
async function getMeUserController(req, res) {
    const user = await userModel.findById(req.user.id);
    res.status(200).json({
        message: "User details fetched successfully",
        user: { id: user._id, username: user.username, email: user.email } });
 }

module.exports= { registerUserController, loginUserController, logoutUserController, getMeUserController }