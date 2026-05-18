import FormControls from '@/components/common-form/form-controls';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { courseLandingPageFormControls } from '@/config';
import { InstructorContext } from '@/context/instructor-context';
import React, { useContext } from 'react'

function CourseLanding() {
    const {courseLandingFormData , setCourseLandingFormData} = useContext(InstructorContext);

    return (
        <Card>
            <CardHeader>
                Course Landing Page
            </CardHeader>
            <CardContent>
                <FormControls
                formControls={courseLandingPageFormControls}
                formData={courseLandingFormData}
                setFormData={setCourseLandingFormData}
                />
            </CardContent>
        </Card>
    )
}

export default CourseLanding;
