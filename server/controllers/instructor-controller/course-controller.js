const Course = require("../../models/Course");

const addNewCourse = async (req,res) =>{
    try {
        const courseData = req.body;
        const newCourseData = new Course(courseData);
        const saveCourse = await newCourseData.save();

        if(saveCourse){
            res.status(201).json({
                success : true,
                message : "Course Saved successfully",
                data : saveCourse
            })
        }

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "Internal server error..."
        })
    }
}

const getAllCourses = async (req,res) =>{
    try {
        const coursesList = await Course.find({});
          res.status(200).json({
            success : true,
            data : coursesList
          })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "Internal server error..."
        })
    }
}

const getCourseDetailsById = async (req,res) =>{
    try {
        const {id} = req.params;
        const courseDetails = await Course.findById(id);
        if(!courseDetails){
            return res.status(404).json({
                success : false,
                message : "Course Not founf"
            })
        }
        res.status(200).json({
            success : true,
            data : courseDetails
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "some error occured"
        })
    }
}

const updateCourseDetailsById = async (req,res) => {
    try {
        const {id} = req.params;
        const updatedCourseData = req.body;
        const updatedCourse = await Course.findByIdAndUpdate(id,updatedCourseData,{new : true});
        if(!updatedCourse){
            res.status(404).json({
                success : false,
                message : " Course not found"
            })
        }
        res.status(200).json({
            success : true,
            message : "Course updated successfully",
            data : updatedCourse
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "some error occured"
        })
    }
}


module.exports = {
    addNewCourse,
    getAllCourses,
    getCourseDetailsById,
    updateCourseDetailsById
}