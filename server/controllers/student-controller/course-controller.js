
const Course = require("../../models/Course");
const StudentCourses = require("../../models/StudentCourses");

const getAllStudentViewCourses = async (req,res) =>{
    try {
        const {category = [],level = [],primaryLanguage = [],sortBy = 'price-lowtohigh'} = req.query;

        
        let filter = {};

        if(category.length){
            filter.category = {$in : category.split(",")};
        }
        if(level.length){
            filter.level = {$in : level.split(",")};
        }
        if(primaryLanguage.length){
            filter.primaryLanguage = {$in : primaryLanguage.split(",")}
        }
        let sortOption = {}
        switch (sortBy) {
            case 'price-lowtohigh':
                sortOption.pricing = 1
                break;
            
            case 'price-hightolow':
                sortOption.pricing = -1
                break;
            case 'title-atoz':
                sortOption.title = 1
                break;
            case 'title-ztoa':
                sortOption.title = -1
                break;
            default:
                sortOption.pricing = 1
                break;
        }
        const courseList = await Course.find(filter).sort(sortOption);
        if(courseList.length === 0){
            return res.status(404).json({
                success : false,
                message : "No course found",
                data : []
            })
        }

        res.status(200).json({
            success : true,
            data : courseList,
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "some error occured"
        })
    }
}


const getStudentViewCourseDetails = async (req,res) =>{
    try {
        const {id} = req.params;
        const courseDetails = await Course.findById(id);
        if(!courseDetails){
            return res.status(404).json({
                success : "false",
                message : "No Course detaails found",
                data : null
            })
        }
        res.status(200).json({
            success : true,
            data : courseDetails,
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "some error occured"
        })
    }
}


const checkCoursePurchaseInfo = async (req,res) =>{
    const {id,studentId} = req.params;

    const studentCourses = await StudentCourses.findOne({
        userId : studentId
    });
    if(!studentCourses){
        return res.status(200).json({
            success : true,
            isCoursePurchased : false
        })
    }
    
    const ifStudentAlreadyBoughtCourse = studentCourses.courses.findIndex(item => item.courseId === id) > -1 
    res.status(200).json({
        success : true,
        isCoursePurchased : ifStudentAlreadyBoughtCourse,
    })
}

module.exports = {getAllStudentViewCourses,getStudentViewCourseDetails,checkCoursePurchaseInfo}