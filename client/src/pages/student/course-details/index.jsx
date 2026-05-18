import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import VideoPlayer from "@/components/video-player";
import { AuthContext } from "@/context/auth-context";
import { StudentContext } from "@/context/student-context"
import { checkCoursePurchaseInfoService, createPaymentService, fetchStudentViewCourseDetailsService } from "@/services";
import { CheckCircle, Globe, Lock, PlayCircle } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router-dom";

// ... imports stay the same

function StudentViewCourseDetailsPage() {
    const {
        studentViewCourseDetails, setStudentViewCourseDetails,
        currentCourseDetailsId, setCurrentCourseDetailsId,
        loading, setLoading
    } = useContext(StudentContext);
    const {auth} = useContext(AuthContext);
    const [displayCurrentVideoFreePreview,setDisplayCurrentVideoFreePreview] = useState(null); 
    const [showFreePreviewDialog,setShowFreePreviewDialog] = useState(false);
    const [approvalUrl,setApprovalUrl] = useState('');
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const calledOnce = useRef(false);

    console.log("Naga",studentViewCourseDetails);
    

    function handleSetFreePreview(getCurrentVideoInfo){
        setDisplayCurrentVideoFreePreview(getCurrentVideoInfo?.videoUrl)
        setShowFreePreviewDialog(true)
    }

    async function handleCreatePayment(){
        const paymentPayload = {
        userId: auth?.user?._id,
        userName: auth?.user?.userName,
        userEmail: auth?.user?.userEmail,
        orderStatus: "pending",
        paymentMethod: "paypal",
        paymentStatus: "initiated",
        orderDate: new Date(),
        paymentId: "",
        payerId: "",
        instructorId: studentViewCourseDetails?.instructorId,
        instructorName: studentViewCourseDetails?.instructorName,
        courseImage: studentViewCourseDetails?.image,
        courseTitle: studentViewCourseDetails?.title,
        courseId: studentViewCourseDetails?._id,
        coursePricing: studentViewCourseDetails?.pricing,
        };
        try {
            const response = await createPaymentService(paymentPayload);
            if (response.success) {
                sessionStorage.setItem(
                    "currentOrderId",
                    JSON.stringify(response?.data?.orderId)
                );
                setApprovalUrl(response?.data?.approveUrl);
            }
        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        // 1. Synchronize the URL ID to the Context ID
        if (id) setCurrentCourseDetailsId(id);
    }, [id, setCurrentCourseDetailsId]);


    useEffect(() => {
        // 2. The "Ignore" flag to prevent Strict Mode/3G race conditions
        console.log("useEfffect 1");
        console.log(currentCourseDetailsId,"Effect 1");
        let isCurrent = true;
        async function fetchDetails() {
            if (currentCourseDetailsId === null) return;

            const checkCoursePurchaseInfoResponse =await checkCoursePurchaseInfoService(currentCourseDetailsId,auth?.user._id);
            if(checkCoursePurchaseInfoResponse?.success && checkCoursePurchaseInfoResponse?.isCoursePurchased){
                navigate(`/course-progress/${currentCourseDetailsId}`);
                return;
            }
            setLoading(true);
            try {
                const response = await fetchStudentViewCourseDetailsService(currentCourseDetailsId);
                
                // 3. ONLY update state if this render is still the active one
                
                if (isCurrent) {
                    if (response?.success) {
                        setStudentViewCourseDetails(response?.data);
                    } else {
                        setStudentViewCourseDetails(null);
                    }
                }
                setLoading(false);
            } catch (error) {
                if (isCurrent) {
                    setLoading(false);
                }
            }
        }

        if(currentCourseDetailsId !== null){
            fetchDetails();
        }
        // 4. Cleanup: This "kills" the result of the first fetch in Strict Mode
        return () => {
            console.log("I am clean up function");
            isCurrent = false;
        };
    }, [currentCourseDetailsId, setLoading, setStudentViewCourseDetails]);

    useEffect(()=>{
        if(!calledOnce.current) {
            calledOnce.current = true;
            setCurrentCourseDetailsId(null);
            setStudentViewCourseDetails(null);
        }
    },[])

    // useEffect(()=>{
    //     if(!location.pathname.includes('course/details')){
    //         setStudentViewCourseDetails(null);
    //         setCurrentCourseDetailsId(null);
    //     }
    // },[location.pathname])

    // Conditional rendering after hooks
    if (loading) return <Skeleton />;
    if (!studentViewCourseDetails) return null;


    if (approvalUrl !== "") {
        window.location.href = approvalUrl;
    }

    const getIndexOfFreePreview = studentViewCourseDetails.curriculum.findIndex(item => item.freePreview);

    return (
        (<div className="container mx-auto p-4">
        <div className=" bg-gray-900 text-white p-8 rounded-t-lg">
            <h1 className="text-3xl font-bold mb-4">{studentViewCourseDetails?.title}</h1>
            <p className="text-xl mb-4">{studentViewCourseDetails?.subtitle}</p>
            <div className="flex items-center space-x-4 mt-2 text-sm">
                <span>Created by {studentViewCourseDetails?.instructorName}</span>
                <span>Created on {studentViewCourseDetails?.date.split('T')[0]}</span>
                <span className="flex items-center">
                    <Globe className="mr-1 h-4 w-4"/>
                    {studentViewCourseDetails?.primaryLanguage}
                </span>
                <span>{studentViewCourseDetails?.students?.length} {studentViewCourseDetails?.students?.length <= 1 ? "Student" : "Students"}</span>
            </div>
        </div>
        <div className="flex flex-col md:flex-row gap-8 mt-8">
            <main className="grow">
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle>What you'll learn</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="grid grid-cols-1 md:grid-cols-2">
                            {studentViewCourseDetails?.objectives?.split(",").map((objective,index) => <li key={index} className="flex items-center">
                                <CheckCircle className="mr-2 h-5 w-5 text-green-700" />
                                <span className="">{objective}</span>
                            </li>)}
                        </ul>
                        
                    </CardContent>
                </Card>
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle>What you'll learn</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {studentViewCourseDetails?.description}
                    </CardContent>
                </Card>
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle>Course Curriculum</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {
                            studentViewCourseDetails?.curriculum.map((curriculumItem,index) =>{
                                return <li key={index} className={`${curriculumItem?.freePreview ? "cursor-pointer" : "cursor-not-allowed" } flex items-center
                                 mb-4`} onClick={curriculumItem?.freePreview ? ()=>handleSetFreePreview(curriculumItem) : null}>
                                    {
                                        curriculumItem.freePreview ? <PlayCircle className="mr-2 h-4 w-4"/> : <Lock className="mr-2 h-4 w-4"/>
                                    }
                                    <span>{curriculumItem.title}</span>
                                </li>
                            })
                        }
                    </CardContent>
                </Card>
            </main>
            <aside className="w-full md:w-125">
                <Card className="sticky top-4">
                    <CardContent className="p-6">
                        <div className="aspect-video mb-4 rounded-lg flex items-center justify-center">
                            <VideoPlayer key={studentViewCourseDetails?._id} url={
                                getIndexOfFreePreview !== -1 ? studentViewCourseDetails?.curriculum[getIndexOfFreePreview].videoUrl : ""
                            } width="450px" height="200px"/>
                        </div>
                        <div className="mb-4">
                            <span className="text-3xl font-bold">${studentViewCourseDetails?.pricing}</span>
                        </div>
                        <Button onClick = {handleCreatePayment} className="w-full">
                            Buy now
                        </Button>
                    </CardContent>
                </Card>
            </aside>
        </div>
        <Dialog open={showFreePreviewDialog} onOpenChange = {setShowFreePreviewDialog}>
            <DialogContent className="w-150">
                <DialogHeader>
                    <DialogTitle>Course Free Preview</DialogTitle>
                </DialogHeader>
                <div className="aspect-video rounded-lg flex items-center justify-center">
                    <VideoPlayer url={displayCurrentVideoFreePreview!== null ? displayCurrentVideoFreePreview : null} width="450px" height="200px"/>
                </div>
                <div>
                    {
                        studentViewCourseDetails.curriculum.filter(item => item.freePreview).map(filterItem => <p onClick={()=>handleSetFreePreview(filterItem)} className="font-bold cursor-pointer">{filterItem?.title}</p>)
                    }
                </div>
                <DialogFooter className="sm:justify-start">
                <DialogClose asChild>
                    <Button type="button">Close</Button>
                </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>) 
    );
}

// function StudentViewCourseDetailsPage(){
//     const {studentViewCourseDetails,setStudentViewCourseDetails,
//         currentCourseDetailsId,setCurrentCourseDetailsId , loading,setLoading} = useContext(StudentContext);
//     const {id} = useParams();
    
//     console.log("StudentCoursedetails",studentViewCourseDetails);
    
    
//     async function fetchStudentViewCourseDetails(){
//         setLoading(true);
//         const response = await fetchStudentViewCourseDetailsService(currentCourseDetailsId);
//         if(response?.success){
//             setStudentViewCourseDetails(response?.data);
//             setLoading(false)
//         }
//         else{
//             setStudentViewCourseDetails(null);
//             setLoading(false);
//         }
//     }

//     useEffect(()=>{
//         if(currentCourseDetailsId !== null) {
//             fetchStudentViewCourseDetails();
//         }
//     },[currentCourseDetailsId])

//     useEffect(() => {
//         if(id) setCurrentCourseDetailsId(id);
//     },[id])

//     if(loading){
//         return <Skeleton/>
//     }

//     const getIndexOfFreePreview = studentViewCourseDetails !== null && studentViewCourseDetails?.curriculum.findIndex(item => item.freePreview);
//     console.log(getIndexOfFreePreview,"Naga");
//     console.log(studentViewCourseDetails?.curriculum[getIndexOfFreePreview] , "Naga");
    
    

//     return (<div className="container mx-auto p-4">
//         <div className=" bg-gray-900 text-white p-8 rounded-t-lg">
//             <h1 className="text-3xl font-bold mb-4">{studentViewCourseDetails?.title}</h1>
//             <p className="text-xl mb-4">{studentViewCourseDetails?.subtitle}</p>
//             <div className="flex items-center space-x-4 mt-2 text-sm">
//                 <span>Created by {studentViewCourseDetails?.instructorName}</span>
//                 <span>Created on {studentViewCourseDetails?.date.split('T')[0]}</span>
//                 <span className="flex items-center">
//                     <Globe className="mr-1 h-4 w-4"/>
//                     {studentViewCourseDetails?.primaryLanguage}
//                 </span>
//                 <span>{studentViewCourseDetails?.students?.length} {studentViewCourseDetails?.students?.length <= 1 ? "Student" : "Students"}</span>
//             </div>
//         </div>
//         <div className="mt-3 flex space-x-6">
//             <main className="flex-1">
//                 <Card className="mb-8">
//                     <CardHeader>
//                         <CardTitle>What you'll learn</CardTitle>
//                     </CardHeader>
//                     <CardContent>
//                         <ul className="grid grid-cols-1 md:grid-cols-2">
//                             {studentViewCourseDetails?.objectives?.split(",").map((objective,index) => <li key={objective} className="flex items-center">
//                                 <CheckCircle className="mr-2 h-5 w-5 text-green-700" />
//                                 <span className="">{objective}</span>
//                             </li>)}
//                         </ul>
                        
//                     </CardContent>
//                 </Card>
//                 <Card>
//                     <CardHeader>
//                         <CardTitle>Course Curriculum</CardTitle>
//                     </CardHeader>
//                     <CardContent>
//                         {
//                             studentViewCourseDetails?.curriculum.map((curriculumItem,index) =>{
//                                 return <li className={`${curriculumItem?.freePreview ? "cursor-pointer" : "cursor-not-allowed" } flex items-center
//                                  mb-4`}>
//                                     {
//                                         curriculumItem.freePreview ? <PlayCircle className="mr-2 h-4 w-4"/> : <Lock className="mr-2 h-4 w-4"/>
//                                     }
//                                     <span>{curriculumItem.title}</span>
//                                 </li>
//                             })
//                         }
//                     </CardContent>
//                 </Card>
//             </main>
//             <aside className="w-full md:w-125">
//                 <Card className="sticky top-4">
//                     <CardContent className="p-6">
//                         <div className="aspect-video mb-4 rounded-lg flex items-center justify-center">
//                             <VideoPlayer key={studentViewCourseDetails?._id} url={
//                                 getIndexOfFreePreview !== -1 ? studentViewCourseDetails?.curriculum[getIndexOfFreePreview].videoUrl : ""
//                             } width="450px" height="200px"/>
//                         </div>
//                     </CardContent>
//                 </Card>
//             </aside>
//         </div>
//     </div>) 
// }

export default StudentViewCourseDetailsPage