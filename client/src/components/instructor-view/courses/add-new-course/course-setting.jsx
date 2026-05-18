import MediaProgressBar from '@/components/media-progress-bar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InstructorContext } from '@/context/instructor-context';
import { mediaUpload } from '@/services';
import React, { useContext } from 'react'

function CourseSettings() {
    
    const {courseLandingFormData , setCourseLandingFormData,
        mediaUploadProgress,setMediaUploadProgress,
        mediaUploadProgressPercentage , setMediaUploadProgressPercentage} = useContext(InstructorContext);

    

    async function handleImageUpload(e){
        const selectedFile = e.target.files[0];
        if(selectedFile){
            const imageFormData = new FormData();
            imageFormData.append("file" , selectedFile)

            try {
                setMediaUploadProgress(true);
                const response = await mediaUpload(imageFormData,setMediaUploadProgressPercentage);
                if(response.success){
                    let cpyOfCourseLandingFormData = {...courseLandingFormData};
                    cpyOfCourseLandingFormData = {
                        ...cpyOfCourseLandingFormData,
                        image : response.data.url
                    }
                    setCourseLandingFormData(cpyOfCourseLandingFormData);
                    setMediaUploadProgress(false);
                }
            } catch (error) {
                console.log(error);
            }
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Course Settings</CardTitle>
            </CardHeader>
            {mediaUploadProgress ?  <MediaProgressBar 
            isMediaUploading = {mediaUploadProgress} progress = {mediaUploadProgressPercentage} /> 
            : null}
            <CardContent>
                {courseLandingFormData?.image ? <img src={courseLandingFormData?.image} /> : (
                    <div className='flex flex-col gap-3'>
                        <Label>Upload Course Image</Label>
                        <Input type = "file" 
                        accept = "image/*"
                        onChange = {handleImageUpload}
                        className ="mb-4"/>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

export default CourseSettings;
