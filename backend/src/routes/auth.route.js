const express = require('express')

const authRouter = express.Router();
const authController=require('../controllers/auth.controller')
const authmiddlware= require("../middlewares/auth.middlewares")

authRouter.post("/register",authController.registerUserController)
authRouter.post("/login",authController.loginUserController)
authRouter.get("/logout",authController.logoutUserController)
authRouter.get("/getme",authmiddlware.authUser,authController.getmeController)

module.exports = authRouter