import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import VideoPlayer from '@/components/video-player';
import { AuthContext } from '@/context/auth-context';
import { StudentContext } from '@/context/student-context';
import { getCurrentCourseProgrssService, markLectureAsViewedService, resetCourseProgrssService } from '@/services';
import { Check, ChevronLeft, ChevronRight, Play } from 'lucide-react'
import React, { useContext, useEffect, useState } from 'react'
import ReactConfetti from 'react-confetti';
import { useNavigate, useParams } from 'react-router-dom'

function StudentViewCourseProgressPage() {

  const navigate = useNavigate();
  const {auth} = useContext(AuthContext);
  const {studentCurrentCourseProgress,setStudentCurrentCourseProgress} = useContext(StudentContext);
  const [lockCourse,setLockCourse] = useState(false);
  const [currentLecture,setCurrentLecture] = useState(null);
  const [showCourseCompleteDialog,setShowCourseCompleteDialog] = useState(false);
  const [showConfetti,setShowConfetti] = useState(false)
  const [isSideBarOpen,setIsSideBarOpen] = useState(true);

  console.log(currentLecture,"current lecture");
  

  const {id} = useParams();
  
  async function fetchCurrentCourseProgress() {
    const response = await getCurrentCourseProgrssService(auth?.user._id,id);
    console.log(response);
    if(response?.success){
      if(!response?.data?.isPurchased){
        setLockCourse(true);
      }
      else{
        setStudentCurrentCourseProgress({
          courseDetails : response?.data?.courseDetails,
          progress : response?.data?.progress
        })
        if(response?.data?.completed){
          setCurrentLecture(response?.data?.courseDetails?.curriculum[0]);
          setShowCourseCompleteDialog(true);
          setShowConfetti(true);
          return;
        }
        if(response?.data?.progress.length===0){
          setCurrentLecture(response?.data?.courseDetails?.curriculum[0])
        }
        else{
          const lastIndexViewedAsTrue = response?.data?.progress?.reduceRight((acc,obj,index) => {
            return acc === -1 && obj.viewed ? index : acc
          },-1);
          setCurrentLecture(response?.data?.courseDetails?.curriculum[lastIndexViewedAsTrue+1]);
        }
      }
    }
    
  }

  async function  updateCourseProgress() {
    console.log("Update course Details??");
    
    if(currentLecture){
      const response = await markLectureAsViewedService(auth.user._id,studentCurrentCourseProgress?.courseDetails?._id,currentLecture?._id);
      if(response?.success){
        fetchCurrentCourseProgress()
      }
    }
  }


  async function handleRewatch() {
    const response = await resetCourseProgrssService(auth?.user._id, studentCurrentCourseProgress?.courseDetails?._id);
    if(response.success){
      setCurrentLecture(null);
      setShowConfetti(false);
      setShowCourseCompleteDialog(false);
      fetchCurrentCourseProgress();
    }
  }

  useEffect(()=>{
    fetchCurrentCourseProgress()
  },[]);

  useEffect(()=>{
    if(currentLecture?.progressValue === 1){
      updateCourseProgress()
    }
  },[currentLecture])

  useEffect(()=>{
    let id = null
    if(showConfetti){
      setTimeout(()=> id = setShowConfetti(false),10000)
    }
    return ()=>{
      clearTimeout(id)
    }
  },[showConfetti])

  return (
    <div className='flex flex-col h-screen bg-[#1c1d1f] text-white'>
      {
        showConfetti && <ReactConfetti />
      }
      <div className='flex items-center justify-between p-4 border-b border-gray-700'>
        <div className='flex items-center space-x-4 '>
          <Button onClick = {()=>navigate('/student-courses')} className="flex items-center" variant='ghost' size='sm'>
            <ChevronLeft className='h-4 w-4 mr-2'/>
            <span>Back to my courses</span>
          </Button>
          <h1 className='text-lg font-bold hidden md:block'>
            {
              studentCurrentCourseProgress?.courseDetails?.title
            }
          </h1>
        </div>
        <Button onClick = {()=>setIsSideBarOpen(!isSideBarOpen)}>
          {
            isSideBarOpen ? <ChevronRight/> : <ChevronLeft/> 
          }
        </Button>
      </div>
      <div className='flex flex-1 overflow-hidden'>
          <div className={`flex-1 ${isSideBarOpen ? "mr-100" : ""} transition-all duration-300`}>
            <VideoPlayer 
            width='100%'
            height='500px'
            url={currentLecture?.videoUrl}
            onProgressUpdate = {setCurrentLecture}
            progressData = {currentLecture}
            />
            <div className='p-6 bg-[#1c1d1f]'>
              <h2 className='text-2xl font-bold mb-2'>{currentLecture?.title}</h2>
            </div>
          </div>
          <div className='relative'>
            <div className={`absolute top-0 right-0 bottom-0 w-100 bg-[#1c1d1f] border-l border-gray-700 transition-all duration-300 ${isSideBarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
              <Tabs defaultValue = "content" className="flex flex-col">
                <TabsList className="grid w-full grid-cols-2 p-0 h-14" >
                  <TabsTrigger value = "content" className=" text-black rounded-none">Course Content</TabsTrigger>
                  <TabsTrigger value="overview" className=" text-black rounded-none">Overview</TabsTrigger>
                </TabsList>
                <TabsContent value = "content">
                  <ScrollArea className="h-full">
                    <div className='p-4 space-y-4'>
                      {
                        studentCurrentCourseProgress?.courseDetails?.curriculum.map(item => 

                          <div key={item._id} className='flex items-center space-x-2 text-sm font-bold cursor-pointer'>
                            {
                              studentCurrentCourseProgress?.progress?.find(progressItem => progressItem.lectureId === item._id)?.viewed === true ?
                              <Check className='h-4 w-4 text-green-500' /> : <Play className='h-4 w-4' /> 
                            }
                            <span>{item.title}</span>
                          </div>
                        )
                      }
                    </div>
                  </ScrollArea>
                </TabsContent>
                <TabsContent value="overview" className="flex-1 overflow-hidden">
                  <ScrollArea className="h-full">
                    <div className='p-4'>
                      <h2 className='text-xl font-bold mb-4'>About this course</h2>
                      <p className='text-gray-400'>{studentCurrentCourseProgress?.courseDetails?.description}</p>
                    </div>
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            </div>
          </div>
      </div>
      <Dialog open = {lockCourse}>
        <DialogContent showOverlay={false} className="sm:w-106.25">
          <DialogHeader>
            <DialogTitle>
              you can't view this page
            </DialogTitle>
            <DialogDescription>
              Please purchase this course to get access
            </DialogDescription>
          </DialogHeader>
          <DialogClose>
            <Button onClick={()=>
              navigate(`/course/details/${id}`)
            }>
              Close
            </Button>
          </DialogClose>
        </DialogContent>
      </Dialog>
      <Dialog open={showCourseCompleteDialog}>
        <DialogContent showOverlay={false} className="sm:w-106.25">
          <DialogHeader>
            <DialogTitle>
              Congratulations!!!
            </DialogTitle>
            <DialogDescription className="flex flex-col gap-3">
              <Label>You have completed the course</Label>
              <p className='flex flex-row gap-3'>
                <Button onClick ={()=>navigate("/student-courses")}>My Courses</Button>
                <Button onClick = {handleRewatch}>Rewatch Course</Button>
              </p>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default StudentViewCourseProgressPage
