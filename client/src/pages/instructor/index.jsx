import InstructorCourses from "@/components/instructor-view/courses";
import InstructorDashboard from "@/components/instructor-view/dashboard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AuthContext } from "@/context/auth-context";
import { InstructorContext } from "@/context/instructor-context";
import { fetchInstructorCourseListService } from "@/services";
import { BarChart, Book, LogOut } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

function InstructorDashboardPage(){

    const [activeTab,setActiveTab] = useState('dashboard')
    const {resetCredentials} = useContext(AuthContext);
    const {instructorCourseList , setInstructorCourseList}= useContext(InstructorContext);

    const menuItems = [
        {
            icon : BarChart,
            label : 'Dashboard',
            value : 'dashboard',
            component : <InstructorDashboard listOfCourses = {instructorCourseList}/>
        },
        {
            icon : Book,
            label : 'courses',
            value : 'courses',
            component : <InstructorCourses listOfCourses = {instructorCourseList}/>
        },{
            icon : LogOut,
            label : 'Logout',
            value : 'logout',
            component : null
        }
    ]

    async function fetchCourseList(){
        try {
            let res = await fetchInstructorCourseListService();
            if(res?.success){
                setInstructorCourseList(res.data)
            }
        } catch (error) {
            console.log(error);
        }
    }

    function handleLogout(){
        resetCredentials();
        sessionStorage.clear();
    }

    useEffect(()=>{
        fetchCourseList();
    },[]);

    return <div className="flex h-full min-h-screen bg-gray-200">
        <aside className="w-64 bg-white shadow-md hidden md:block">
            <div className="p-4">
                <h2 className="text-2xl font-bold mb-4">Instructor view</h2>
                <nav>
                    {menuItems.map(menuItem => <Button className="justify-start cursor-pointer mb-2 w-full"
                    key={menuItem.value}
                    onClick = {menuItem.value === "logout" ? handleLogout : ()=> setActiveTab(menuItem.value)} 
                    >
                        <menuItem.icon className="mr-2 h-4 w-4"/>
                        {menuItem.label}

                    </Button>)}
                </nav>
            </div>
        </aside>
        <main className="flex-1 p-8 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold mb-8">
                    Dashboard
                </h1>
                <Tabs 
                value = {activeTab}
                onValueChange = {setActiveTab}>
                    {
                        menuItems.map(menuItem =>{
                            return <TabsContent key={menuItem.value} value = {menuItem.value}>
                                {
                                    menuItem.component !== null ? menuItem.component : null  
                                }
                            </TabsContent>
                        })
                    }
                </Tabs>
            </div>
        </main>
    </div>
}

export default InstructorDashboardPage;