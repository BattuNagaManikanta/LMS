const express = require("express");
const {registerUser, loginUser} = require("../../controllers/auth-controller/index.js");
const authenticate = require("../../middleware/auth-middleware.js");

const router = express.Router();

router.post('/register',registerUser);
router.post('/login',loginUser);
router.get('/check-auth',authenticate,(req,res)=>{
    const user = req.user;
    return res.status(200).json({
        success : true,
        message : "Authenticated user",
        data : {
            user
        }
    })
})


module.exports = router