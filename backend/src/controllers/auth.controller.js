const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlackListModel = require("../models/balcklisted.model")


async function registerUserController(req, res){

    const {username,email,password}=req.body

    if(!username || !email || !password){
        return res.status(400).json({message :"please provide username, email and password"
        })
    }

    const isUserAlreadyExist = await userModel.findOne({
        $or: [{username},{email}]
    })

    if(isUserAlreadyExist){
        return res.status(400).json({message:"Account aready exists with username or email"})
    }

    const hash = await bcrypt.hash(password,10)

    const user = await userModel.create({
        username,
        email,
        password: hash
    }) 

    const token = jwt.sign({
        id:user._id, username: user.username
    },process.env.JWT_SECRET,{
        expiresIn:"1d" 
    })

    res.cookie("token", token)

    res.status(201).json({
        message:"User Registered Successfully",
        user:{
           id: user._id,
           username: user.username,
           email: user.email
        }

    })
}

async function loginUserController(req, res){
    const {email , password}=req.body

    const user = await userModel.findOne({email})
    
    if(!user){
        return res.status(400).json({
            message:"Invalid Email or password"
        })
    }

    const isPasswordValid = await bcrypt.compare(password,user.password)

    if(!isPasswordValid){
        return res.status(400).json({
            message:"Invalid Email or password"
        }) 
    }

     const token = jwt.sign({
        id:user._id, username: user.username
    },process.env.JWT_SECRET,{
        expiresIn:"1d" 
    })

    res.cookie('token', token)

    res.status(200).json({message:"User LoggedIN Successfully",
        user:{
            id:user._id,
            username: user.username,
            email:user.email
        }
    })
}

async function logoutUserController(req,res){
    const token = req.cookies.token

    if(token){

        await tokenBlackListModel.create({token})

    }

    res.clearCookie("token")

    res.status(200).json({message:"User Logged out successfully"})
}

async function getmeController(req,res){
    const user = await userModel.findById(req.user.id)

    res.status(200).json({
        message:"User Detailed fetched Successfully",
        user:{
            id:user._id,
            username:user.username,
            email:user.email
        }
    })
}
module.exports ={
    registerUserController,
    loginUserController,
    logoutUserController,
    getmeController}