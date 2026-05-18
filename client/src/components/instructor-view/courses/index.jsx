import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { courseCurriculumInitialFormData, courseLandingInitialFormData } from '@/config'
import { InstructorContext } from '@/context/instructor-context'
import { Delete, Edit } from 'lucide-react'
import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'

const InstructorCourses = ({listOfCourses}) => {
  const navigate= useNavigate();
  const { setCurrentEditedCourseId,
    setCourseLandingFormData,setCourseCurriculumFormData,} = useContext(InstructorContext);

  return (
    <Card>
      <CardHeader className="flex justify-between items-center">
        <CardTitle className="text-3xl font-extrabold">All Courses</CardTitle>
        <Button onClick={()=>{
          setCurrentEditedCourseId(null);
          navigate("/instructor/create-new-course");
          setCourseLandingFormData(courseLandingInitialFormData);
          setCourseCurriculumFormData(courseCurriculumInitialFormData);
        }} className="p-6">
          Create New Course
        </Button>
      </CardHeader>
      <CardContent>
        <div>
          <Table>
            <TableCaption>A list of your students and courses.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Students</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {listOfCourses && listOfCourses.length > 0 ? listOfCourses.map(course => <TableRow key={course._id}>
                <TableCell className="font-medium">{course.title}</TableCell>
                <TableCell>{course.students.length}</TableCell>
                <TableCell>${course.pricing * course.students.length}</TableCell>
                <TableCell className="text-right">
                  <Button onClick={(e) =>{
                    navigate(`/instructor/edit-course/${course._id}`)
                  }} variant='ghost' size='sm' className='size-8 cursor-pointer'>
                    <Edit></Edit>
                  </Button>
                  <Button variant='ghost' size='sm' className='size-8 cursor-pointer'>
                    <Delete/>
                  </Button>
                </TableCell>
              </TableRow>) : null }
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

export default InstructorCourses
