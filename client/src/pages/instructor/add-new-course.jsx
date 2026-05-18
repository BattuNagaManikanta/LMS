import CourseCurriculum from '@/components/instructor-view/courses/add-new-course/course-curriculum'
import CourseLanding from '@/components/instructor-view/courses/add-new-course/course-landing'
import CourseSettings from '@/components/instructor-view/courses/add-new-course/course-setting'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { courseCurriculumInitialFormData, courseLandingInitialFormData } from '@/config'
import { AuthContext } from '@/context/auth-context'
import { InstructorContext } from '@/context/instructor-context'
import { addNewCourseService, fetchInstructorCourseDetailsService, updateCourseByIdService } from '@/services'
import { param } from 'framer-motion/client'
import React, { useContext, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

function AddNewCoursePage() {

  const {courseLandingFormData,courseCurriculumFormData,
    setCourseLandingFormData,setCourseCurriculumFormData,
    currentEditedCourseId , setCurrentEditedCourseId}  = useContext(InstructorContext);
  const {auth} = useContext(AuthContext);
  const navigate = useNavigate();
  const params = useParams();

  function isEmpty(value){
    if(Array.isArray(value)){
      return value.length === 0
    }

    return value === "" || value===null || value === undefined
  }

  function validateFormData(){
    for(const key in courseLandingFormData){
      if(isEmpty(courseLandingFormData[key])){
        return false
      }
    }
    let hasPreview = false;
    for(const item of courseCurriculumFormData){
      if(isEmpty(item.title) || isEmpty(item.videoUrl) || isEmpty(item.public_id)){
        return false;
      }
      if(item.freePreview){
        hasPreview = true;
      }
    }
    return hasPreview;
  }

  async function fetchCurrentCourseDetails(){
    const response = await fetchInstructorCourseDetailsService(currentEditedCourseId);
    if(response?.success){
      const setCourseFormData = Object.keys(courseLandingInitialFormData).reduce((acc,key) =>{
        acc[key] = response?.data[key] || courseLandingInitialFormData[key];
        return acc;
      },[]);
      setCourseLandingFormData(setCourseFormData);
      setCourseCurriculumFormData(response?.data.curriculum)
    }
  }
  async function handleCreateCourse(){
    const courseFinalFormData = {
      instructorId : auth?.user?._id,
      instructorName : auth?.user?.userName,
      date : new Date(),
      ...courseLandingFormData,
      students : [],
      curriculum : courseCurriculumFormData,
      isPublished : true
    }
    try {
      let res = await (currentEditedCourseId ? updateCourseByIdService(currentEditedCourseId, courseFinalFormData) : addNewCourseService(courseFinalFormData)) 
      if(res?.success){ 
        setCourseLandingFormData(courseLandingInitialFormData);
        setCourseCurriculumFormData(courseCurriculumInitialFormData);
        navigate(-1);
      }
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(()=>{
    if(currentEditedCourseId !== null){
      fetchCurrentCourseDetails();
    }
  },[currentEditedCourseId])

  useEffect(()=>{
    if(params?.courseId) {
      setCurrentEditedCourseId(params?.courseId);
    }
  },[params?.courseId]) 

  return (
    <div className='container mx-auto p-6'>
      <div className='flex justify-between'>
        <h1 className='text-3xl font-extrabold mb-5'>Create a New Course</h1>
        <Button
        onClick = {handleCreateCourse}
        disabled = {!validateFormData()} className="text-sm tracking-wider">SUBMIT</Button>
      </div>
      <Card>
        <CardContent>
            <div className="container mx-auto p-4">
                <Tabs className={""} defaultValue = "curriculum">
                    <TabsList >
                        <TabsTrigger className={"cursor-pointer"} value = "curriculum">Curriculum</TabsTrigger>
                        <TabsTrigger value = 'course-landing-page' className={"cursor-pointer"}>Course Landing Page</TabsTrigger>
                        <TabsTrigger value = 'settings' className={"cursor-pointer"}>Settings</TabsTrigger>
                    </TabsList>
                    <TabsContent value = "curriculum">
                        <CourseCurriculum/>
                    </TabsContent>
                    <TabsContent value = "course-landing-page">
                        <CourseLanding/>
                    </TabsContent>
                    <TabsContent value = "settings">
                        <CourseSettings/>
                    </TabsContent>
                </Tabs>
            </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AddNewCoursePage
