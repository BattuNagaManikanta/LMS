import { createContext, useState } from "react";

export const StudentContext = createContext(null);


export default function StudentProvider({children}){

    const [studentViewCoursesList,setStudentViewCoursesList] = useState([]);
    const [loading,setLoading] = useState(false);
    const [studentViewCourseDetails,setStudentViewCourseDetails] = useState(null);
    const [currentCourseDetailsId,setCurrentCourseDetailsId] = useState(null);
    const [studentBoughtCourseList,setStudentBoughtCourseList] = useState([]);
    const [studentCurrentCourseProgress,setStudentCurrentCourseProgress] = useState({});

    return (<StudentContext.Provider 
        value={{studentViewCoursesList,setStudentViewCoursesList 
        , loading,setLoading,studentViewCourseDetails,
        setStudentViewCourseDetails,currentCourseDetailsId,setCurrentCourseDetailsId,
        studentBoughtCourseList,setStudentBoughtCourseList,
        studentCurrentCourseProgress,setStudentCurrentCourseProgress
        }}>
            {children}
        </StudentContext.Provider>)
}