import { Link, Route, Routes } from "react-router-dom"
import { Button } from "./components/ui/button"
import AuthPage from "./pages/auth"
import RouteGuard from "./components/route-guard"
import { useContext } from "react"
import { AuthContext } from "./context/auth-context"
import InstructorDashboardPage from "./pages/instructor"
import StudentViewCommonLayout from "./components/student-view/common-layout"
import StudentHomePage from "./pages/student/home"
import NotFoundPage from "./pages/not-found"
import AddNewCoursePage from "./pages/instructor/add-new-course"
import { GraduationCap } from "lucide-react"
import StudentViewCoursesPage from "./pages/student/courses"
import StudentViewCourseDetailsPage from "./pages/student/course-details"
import PaypalPaymentReturnPage from "./pages/student/payment-return"
import StudentCoursePage from "./pages/student/student-courses"
import StudentViewCourseProgressPage from "./pages/student/course-progress"


function App() {

  const {auth} = useContext(AuthContext);
  
  return (
    <div>
      <Routes>
      <Route path="*" element = {<NotFoundPage/>} />


      <Route path="/auth"
      element = {<RouteGuard element={<AuthPage />}  authenticated={auth?.authenticate} user={auth?.user}/>} />

      <Route
      path="/instructor"
      element = {
        <RouteGuard element={<InstructorDashboardPage/>} authenticated={auth?.authenticate} user={auth?.user} />
      }
      />

      <Route
      path="/instructor/create-new-course"
      element = {
        <RouteGuard element={<AddNewCoursePage/>} authenticated={auth?.authenticate} user={auth?.user} />
      }
      />

      <Route
      path="/instructor/edit-course/:courseId"
      element = {
        <RouteGuard element={<AddNewCoursePage/>} authenticated={auth?.authenticate} user={auth?.user} />
      }
      />
      <Route path="/" 
        element = {<RouteGuard element={<StudentViewCommonLayout/>} authenticated={auth?.authenticate} user={auth?.user} /> }
        >
        <Route path="/" element= {<StudentHomePage/>} />
        <Route path="home" element= {<StudentHomePage/>} />
        <Route path="courses" element = {<StudentViewCoursesPage/>} />
        <Route path="course/details/:id" element={<StudentViewCourseDetailsPage/>} />
        <Route path="payment-return" element={<PaypalPaymentReturnPage/>} />
        <Route path="student-courses" element={<StudentCoursePage/>} />
        <Route path="course-progress/:id" element={<StudentViewCourseProgressPage/>} />
        
      </Route>

    </Routes>
    </div>
    
   
  )
}

export default App
