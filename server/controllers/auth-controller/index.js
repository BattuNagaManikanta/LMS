const User = require("../../models/User.js");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken")


const registerUser = async (req,res) =>{
    const {userName,userEmail,password,role} = req.body;
    const existingUser = await User.findOne({$or : [{userEmail},{userName}]});
    if(existingUser){
        return res.status(400).json({
            success : false,
            message : "username or email already exists"
        })
    }
    const hashPassword = await bcryptjs.hash(password,10);
    const newUser = new User({userName,userEmail, role,password : hashPassword});

    await newUser.save();
    return res.status(201).json({
        success : true,
        message : "User registered Successfully"
    });
};

const loginUser = async (req,res) =>{
    const {userEmail,password} = req.body;
    const checkUser =  await User.findOne({userEmail});
    if(!checkUser || !(await bcryptjs.compare(password,checkUser.password))){
        return res.status(401).json({
            success : false,
            message : "Invalid Credentials"
        })
    }
    const accessToken = jwt.sign({
        _id : checkUser._id,
        userName : checkUser.userName,
        userEmail : checkUser.userEmail,
        role : checkUser.role
    },'JWT_SECRET',{expiresIn : '720m'})
    
    res.status(200).json({
        success : true,
        message : "Logged in successfully",
        data : {
            accessToken,
            user : {
                _id : checkUser._id,
                userName : checkUser.userName,
                userEmail : checkUser.userEmail,
                role : checkUser.role
            }
        }
    })
}



module.exports = {registerUser,loginUser}