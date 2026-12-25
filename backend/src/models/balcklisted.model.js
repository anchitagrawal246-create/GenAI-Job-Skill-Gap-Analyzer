const mongoose = require("mongoose")

const blacklistTokenSchema = new mongoose.Schema({
    token:{
        type:String,
        required: [true,"token is required to be blacklist"]

    },
    
},{timestamps:true})

const  tokenBlackListModel = mongoose.model("blacklistToken",blacklistTokenSchema)

module.exports = tokenBlackListModel