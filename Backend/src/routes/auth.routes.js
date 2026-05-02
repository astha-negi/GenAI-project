const express = require('express');
const authController = require('../controllers/auth.controller');
const authRouter = express.Router();
const authMiddleware = require('../middlewares/auth.middleware');
/**
 *@route POST /api/auth/register
 *@desc Register a new user
 *@access Public
 */
authRouter.post('/register', authController.registerUserController);
/**
 * @route POST /api/auth/login
 * @desc Login a user, expects email and password i
 * @access Public
 */
authRouter.post('/login', authController.loginUserController);

/**
 * @route GET /api/auth/logout
 * @desc Logout a user by clearing the token cookie and adding token in blacklist
 * @access Public
 */
authRouter.get('/logout', authController.logoutUserController);

/**
 * @route GET /api/auth/get-me
 * @desc Get the current logged-in user details
 * @access Private
 */
authRouter.get('/get-me', authMiddleware.authUser, authController.getMeUserController);

module.exports = authRouter;
