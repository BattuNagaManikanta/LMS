import axiosInstance from '@/api/axiosInstance';
import MediaProgressBar from '@/components/media-progress-bar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import VideoPlayer from '@/components/video-player';
import { InstructorContext } from '@/context/instructor-context';
import { mediaBulkUploadService, mediaDeleteService, mediaUpload } from '@/services';
import { title } from 'framer-motion/client';
import { Upload } from 'lucide-react';

import React, { useContext, useEffect, useRef, useState } from 'react'

function CourseCurriculum() {

    const {courseCurriculumFormData , setCourseCurriculumFormData , 
        mediaUploadProgress , setMediaUploadProgress,
        mediaUploadProgressPercentage , setMediaUploadProgressPercentage} = useContext(InstructorContext);

    const bulkUploadInputRef = useRef(null);
    const newItemRef = useRef(null);
    const [error,setError] = useState('');

    
    function handleAddCourse(){
        setCourseCurriculumFormData([
            ...courseCurriculumFormData , 
        {
            title  : '',
            videoUrl : '',
            freePreview : false,
            public_id : ''
        }
        ])

        setTimeout(()=>{
            newItemRef?.current.scrollIntoView({behavior : "smooth"})
        },1000);
    }

    function handleCourseTitleChange(event , currentIndex){
        let cpyOfCourseCurriculumFormData = [...courseCurriculumFormData];
        cpyOfCourseCurriculumFormData[currentIndex] = {
            ...cpyOfCourseCurriculumFormData[currentIndex],
            title : event.target.value
        }
        setCourseCurriculumFormData(cpyOfCourseCurriculumFormData);
    }


    function handleFreePreviewChange(value,currentIndex){
        
        let cpyOfCourseCurriculumFormData = [...courseCurriculumFormData];
        cpyOfCourseCurriculumFormData[currentIndex] = {
            ...cpyOfCourseCurriculumFormData[currentIndex],
            freePreview : value
        }
        setCourseCurriculumFormData(cpyOfCourseCurriculumFormData);
    }

    async function handleSingleLectureUpload(event,currentIndex){
        const selectedFile = event.target.files[0];

        if(selectedFile){
            const videoFormData = new FormData();
            videoFormData.append("file" , selectedFile)
            try {
                setMediaUploadProgress(true);
                const response = await mediaUpload(videoFormData, setMediaUploadProgressPercentage);
                if(response.success){
                    let cpyOfCourseCurriculumFormData = [...courseCurriculumFormData];
                    cpyOfCourseCurriculumFormData[currentIndex] = {
                        ...cpyOfCourseCurriculumFormData[currentIndex],
                        videoUrl : response.data.url,
                        public_id : response.data.public_id
                    }
                    setCourseCurriculumFormData(cpyOfCourseCurriculumFormData);
                    setMediaUploadProgress(false);
                }
            } catch (error) {
                console.log(error);
            }
        }
    }

    function isCourseCurriculumFormDataValid(){
        return courseCurriculumFormData.every(item =>{
            return item && typeof item === 'object' && item.title.trim() !== "" && item.videoUrl.trim() !==""
        })
    }


    async function handleReplaceVideo(index){
        let cpyOfCourseCurriculumFormData = [...courseCurriculumFormData];
        let publicIdToDelete = cpyOfCourseCurriculumFormData[index].public_id;
        try {
            let deletedRes = await mediaDeleteService(publicIdToDelete);
            if(deletedRes.success){
                cpyOfCourseCurriculumFormData[index].public_id = "";
                cpyOfCourseCurriculumFormData[index].videoUrl  = "";
                setCourseCurriculumFormData(cpyOfCourseCurriculumFormData);
            }
        } catch (error) {
            console.log("Error in file deletion ", error);
        }
    }

    function areAllCourseCurriculumFormDataObjectsEmpty(curriculumFormData){
        return curriculumFormData.every(item => {
            return Object.entries(item).every(([key,value]) => {
                if(typeof value === "boolean") return true
                return value === ""
            }) 
        })
    }

    // function handleOpenBulkUplaodDialog() {
    //     bulkUploadInputRef.current
    // }

    async function handleMediaBulkUpload(e){
        
        const selectedFiles= Array.from(e.target.files);
        const bulkFormData = new FormData();

        selectedFiles.forEach(fileItem => bulkFormData.append('files',fileItem));
        
        try {
            setMediaUploadProgress(true);
            const res = await mediaBulkUploadService(bulkFormData , setMediaUploadProgress);
            if(res?.success){

                let cpyOfCourseCurriculumFormData = areAllCourseCurriculumFormDataObjectsEmpty(courseCurriculumFormData)
                ? [] : [...courseCurriculumFormData];
                cpyOfCourseCurriculumFormData = [
                    ...cpyOfCourseCurriculumFormData,
                    ...res?.data?.map((item,index) =>{  
                     return {
                        title : `Lecture ${cpyOfCourseCurriculumFormData.length+index+1}`,
                        videoUrl : item?.url,
                        public_id : item?.public_id,
                        freePreview : false
                    }
                })
                ]
                setCourseCurriculumFormData(cpyOfCourseCurriculumFormData);
                setMediaUploadProgress(false);
            }
        } catch (error) {   
            console.log(error);
            setMediaUploadProgress(false);
            setError(error)
        }
        
        
    }

    async function handleDeleteLecture(lectureInd){

        let cpyCurriculumFormData = [...courseCurriculumFormData];
        let deleteLecture = cpyCurriculumFormData[lectureInd];
        try {
            // setMediaUploadProgress(true);
            const res = await mediaDeleteService(deleteLecture.public_id);
            if(res?.success){
                cpyCurriculumFormData = cpyCurriculumFormData.filter((_,index) => index !==lectureInd);
                setCourseCurriculumFormData(cpyCurriculumFormData);
                setMediaUploadProgress(false)
            }
        } catch (error) {
            console.log(error);
            //  setMediaUploadProgress(false)
        }
        setCourseCurriculumFormData(cpyCurriculumFormData);
    }

    return (
        
        <Card>
            <CardHeader className="flex justify-between">
                <CardTitle>Create Course Curriculum</CardTitle>
                <div>
                    <Button asChild variant='outline'>
                        <label htmlFor="bulk-media-upload" className="cursor-pointer">
                            <Upload/> Bulk upload 
                        </label>
                    </Button>
                    <Input 
                    id = "bulk-media-upload"
                    type="file"
                    ref = {bulkUploadInputRef}
                    accept = "video/*"
                    multiple
                    className={"hidden"}
                    onChange = {handleMediaBulkUpload}
                    />
                </div>
            </CardHeader>
            <div className='p-4'>
                {mediaUploadProgress ?  <MediaProgressBar 
                isMediaUploading = {mediaUploadProgress} progress = {mediaUploadProgressPercentage} /> 
                : null}
            </div>
            {error ? <div>{error.response}</div> : null}
            <CardContent>
                <Button disabled = {!isCourseCurriculumFormDataValid() || mediaUploadProgress} onClick = {handleAddCourse}>Add Lecture</Button>
                <div className='mt-4 space-y-4'>
                    {courseCurriculumFormData.map((curriculumItem , index) =>(
                        <div ref={index === courseCurriculumFormData.length - 1 ? newItemRef : null} key={index} className='border p-5 rounded-md'>
                            <div className='flex gap-5 items-center'>
                                <h3 className='whitespace-nowrap'>Lecture {index + 1}</h3>
                                <Input name = "title" 
                                placeholder = {`Enter Lecture Title - ${index+1}`}
                                className="max-w-96"
                                onChange = {(e) => handleCourseTitleChange(e,index)}
                                value = {courseCurriculumFormData[index].title}
                                />
                                <div className='flex items-center space-x-2'>
                                    <Switch onCheckedChange = {(value) => handleFreePreviewChange(value,index)}
                                    checked = {courseCurriculumFormData[index].freePreview}
                                    id = {`freepreview-${index + 1}`}
                                    />
                                    <Label htmlFor = {`freepreview-${index + 1}`}>Free Preview</Label>
                                </div>
                            </div>
                            {
                            courseCurriculumFormData[index].videoUrl ? 
                            <div className='flex gap-3 p-4'>
                                <VideoPlayer width='420px' height='200px' url={courseCurriculumFormData[index].videoUrl}/>
                                <Button onClick = {(e) => handleReplaceVideo(index)}>Replace Video</Button>
                                <Button onClick ={(e) => handleDeleteLecture(index)} className="bg-red-500">Delete Lecture</Button>
                            </div>
                            :
                            <div className='mt-6'>
                                <Input
                                type="file"
                                accept = "video/*"
                                onChange = {(event) => handleSingleLectureUpload(event,index)}
                                />
                            </div>
                            }
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

export default CourseCurriculum;
