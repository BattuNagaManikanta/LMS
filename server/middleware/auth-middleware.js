const jwt = require("jsonwebtoken")

const verifyToken = (token,secret)=>{
    return jwt.verify(token,secret);
}

const authenticate = (req,res,next) =>{
    const authHeader = req.headers.authorization;
    if(!authHeader){
        return res.status(401).json({
            success : false,
            message : "User is not authenticated"
        })
    }
    try{
        const token = authHeader.split(" ")[1];
        const payload = verifyToken(token,'JWT_SECRET');
        req.user = payload;
        next();
    }
    catch(err){
        return res.status(401).json({ message: "Invalid or expired token" });
    }   
}

module.exports = authenticate