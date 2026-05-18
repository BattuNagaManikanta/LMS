const CourseProgress = require("../../models/CourseProgress");
const Course = require("../../models/Course");
const StudentCourses = require("../../models/StudentCourses");


const markCurrentLectureAsViewed = async (req,res) =>{
    try {
        const {userId,courseId,lectureId} = req.body;

        let progress = await CourseProgress.findOne({userId,courseId});
        if(!progress){
            progress = new CourseProgress({
                userId,
                courseId,
                lectureProgress : [
                    {
                        lectureId,viewed : true,dateViewed : new Date()
                    }
                ]
            })
            await progress.save();
        }
        else{
            const lectureProgress = progress.lectureProgress.find(item => item.lectureId === lectureId);
            if(lectureProgress){
                lectureProgress.viewed = true;
                lectureProgress.dateViewed = new Date();
            }
            else{
                progress.lectureProgress.push({
                    lectureId,
                    viewed : true,
                    dateViewed : new Date()
                })
            }
            await progress.save();
        }
        
        const course = await Course.findById(courseId)

        if(!course){
            return res.status(404).json({
                success : false,
                message : "course not found"
            })
        }

        const allLecturesViewed = progress.lectureProgress.length ===  course.curriculum.length && progress.lectureProgress.every(item => item.viewed);
        if(allLecturesViewed){
            progress.completed = true;
            progress.completionDate = new Date();

            await progress.save();
        }

        res.status(200).json({
            success : true,
            message : "Lecture marked as viewed",
            data : progress,
        })

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : true,
            message  : "some error occured"
        })
    }
}


const getCurrentCourseProgress = async (req,res) =>{
    try {
        const {userId,courseId} =req.params;
        const studentPurchasedCourses = await StudentCourses.findOne({userId});
        const isCurrentCoursePurchasedByUserOrNot = studentPurchasedCourses?.courses?.findIndex(item => item.courseId===courseId) > -1
        console.log(isCurrentCoursePurchasedByUserOrNot);
        if(!isCurrentCoursePurchasedByUserOrNot){
            return res.status(200).json({
                success : true,
                data : {
                    isPurchased : false,
                },
                message : "you need to purchase this course to access it"
            })
        }
        const currentUserCourseProgress = await CourseProgress.findOne({userId,courseId})
        console.log(currentUserCourseProgress);
        if(!currentUserCourseProgress || currentUserCourseProgress.lectureProgress.length === 0){
            const course = await Course.findById(courseId);
            if(!course){
                return res.status(404).json({
                    success : false,
                    message : "Course not found"
                })
            }
            return res.status(200).json({
                success : true,
                message : 'No progress found you can start watching the course',
                data : {
                    courseDetails : course,
                    progress : [],
                    isPurchased : true,
                }
            })
        }
        const course = await Course.findById(courseId);
        res.status(200).json({
            success : true,
            data : {
                courseDetails : course,
                progress : currentUserCourseProgress.lectureProgress,
                completed : currentUserCourseProgress.completed,
                completionDate : currentUserCourseProgress.completionDate,
                isPurchased : true
            }
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : true,
            message  : "some error occured"
        })
    }
}


const resetCurrentCourseProgress = async (req,res) =>{
    try {
        const {userId,courseId} = req.body;
        const progress = await CourseProgress.findOne({userId,courseId});
        if(!progress){
            return res.status(404).json({
                success : false,
                message : "progress not found"
            })
        }
        progress.lectureProgress = [];
        progress.completed = false
        progress.completionDate = null;

        await progress.save();

        res.status(200).json({
            success : true,
            message : "course progress has been reset",
            data : progress
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : true,
            message  : "some error occured"
        })
    }
}


module.exports = {markCurrentLectureAsViewed,getCurrentCourseProgress,resetCurrentCourseProgress}
