require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const authRouter = require("./routes/auth-routes");
const mediaRoutes = require("./routes/instructor-routes/media-routes")
const instructorRoutes = require("./routes/instructor-routes/course-routes")
const studentViewCourseRoutes = require("./routes/student-routes/course-routes")
const studentViewOrderRoutes = require("./routes/student-routes/order-routes");
const studentCoursesRoutes = require("./routes/student-routes/student-courses-routes");
const studentCoursesProgressRoutes = require("./routes/student-routes/course-progress-routes");


const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONO_URL

app.use(cors({
    origin : process.env.CLIENT_URL,
    methods : ["GET","POST","PUT","DELETE"],
    allowedHeaders : ["Content-Type", "Authorization"]
}));

app.use(express.json());

mongoose.connect(MONGO_URI).then(()=>console.log("MONGODB is connected")).catch((e)=>console.log(e));

app.use("/auth",authRouter);
app.use("/media", mediaRoutes);
app.use("/instructor/course",instructorRoutes);
app.use("/student/course",studentViewCourseRoutes);
app.use("/student/order", studentViewOrderRoutes);
app.use("/student/courses-bought",studentCoursesRoutes);
app.use("/student/course-progress",studentCoursesProgressRoutes);

app.use((err,req,res,next) =>{
    console.log(err.stack);
    res.status(500).json({
        success : false,
        message : "something went wrong : " + err
    })
})

app.listen(PORT,()=>{
    console.log("server is now listening on port "+PORT);
})

