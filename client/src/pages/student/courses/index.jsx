import { Button } from "@/components/ui/button"
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label";
import { filterOptions, sortOptions } from "@/config";
import { AuthContext } from "@/context/auth-context";
import { StudentContext } from "@/context/student-context";
import { checkAuthService, checkCoursePurchaseInfoService, fetchStudentViewCourseListService } from "@/services";
import { ArrowUpDownIcon } from "lucide-react"
import { useContext, useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom";

function StudentViewCoursesPage(){

    const [sort,setSort] = useState("price-lowtohigh");
    const [filters,setFilters] = useState(JSON.parse(sessionStorage.getItem("filters")) || {});
    const [searchParams,setSearchParams] = useSearchParams();
    const {auth} = useContext(AuthContext)
    const {studentViewCoursesList,setStudentViewCoursesList,loading,setLoading} = useContext(StudentContext);
    const navigate = useNavigate();

    

    function handleFilterOnChange(catalogue,filterName){
        let cpyFilters = {...filters};
        
        if(!cpyFilters[catalogue]){
            cpyFilters[catalogue] = [filterName.id]
        }
        else{
            let flag = 0;
            cpyFilters[catalogue].forEach((ele , i) => {
                if(ele === filterName.id){
                    cpyFilters[catalogue].splice(i,1);
                    if(cpyFilters[catalogue].length === 0){
                        delete cpyFilters[catalogue];
                    }
                    flag++;
                }
            })
            if(flag ===0){
                cpyFilters[catalogue].push(filterName.id)
            }
        }
        setFilters(cpyFilters);
        sessionStorage.setItem('filters', JSON.stringify(cpyFilters));
    }

    function createSearchParamsHelper(){
        const queryParams = [];
        for(const [key,value] of Object.entries(filters)){
            if(Array.isArray(value) && value.length > 0){
                const queryString = value.join(',');
                queryParams.push(`${key}=${encodeURIComponent(queryString)}`);
            }
        }
        return queryParams.join('&');
    }


    

    async function handleCourseNavigate(getCurrrentCourseId){
        const response = await checkCoursePurchaseInfoService(getCurrrentCourseId,auth?.user?._id);
        if(response?.success){
            if(response?.isCoursePurchased){
                navigate(`/course-progress/${getCurrrentCourseId}`);
                return
            }
            else{
                navigate(`/course/details/${getCurrrentCourseId}`);
                return
            }
        }
        
    }

    useEffect(()=>{
        const buildQueryStringForFilters = createSearchParamsHelper();
        setSearchParams(new URLSearchParams(buildQueryStringForFilters))
    },[filters]);

    useEffect(()=>{
        let isCurrent = true;
        if(Object.keys(filters).length >= 0 && sort !==null){

            async function  fetchAllStudentViewCourses(filters,sort){
                const query = new URLSearchParams({
                    ...filters,
                    sortBy : sort
                })
                try {
                    setLoading(true)
                    const response = await fetchStudentViewCourseListService(query.toString());
                    if(isCurrent){
                        if(response?.success){
                        setStudentViewCoursesList(response?.data);
                        setLoading(false);
                        }
                    }
                } catch (error) {
                    console.log(error);
                    setStudentViewCoursesList([]);
                    setLoading(false);
                }
            }

            fetchAllStudentViewCourses(filters,sort)
        }
        return ()=> {
            isCurrent=false;
            sessionStorage.removeItem('filters');
        }
    },[filters,sort]);

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-3xl font-bold mb-4">All course</h1>
            <div className="flex flex-col md:flex-row gap-4">
                <aside className="w-full md:w-64 space-y-4 border-r-2">
                    <div className="space-y-4">
                        {Object.keys(filterOptions).map(keyItem => (
                            <div className="p-4 space-y-4">
                                <h3 className="font-bold mb-3">{keyItem.toUpperCase()}</h3>
                                <div className="grid gap-2 mt-2">
                                    {filterOptions[keyItem].map(item => (
                                        <Label className="flex items-center font-medium gap-3 text-sm cursor-pointer">
                                            <Checkbox checked = {(filters && Object.keys(filters).length > 0 && 
                                                filters[keyItem] && filters[keyItem].length > 0 && 
                                                (filters[keyItem].indexOf(item.id) === -1 ? false : true)) || false} 
                                                onCheckedChange = {() => handleFilterOnChange(keyItem,item)} className="border-black"/>
                                            <span className="">{item.label}</span>
                                        </Label>
                                    ))}
                                </div>
                            </div>
                        )) }
                    </div>
                </aside>
                <main className="flex-1">
                    <div className="flex justify-end items-center mb-4 gap-5">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="flex items-center gap-1 p-5">
                                    <ArrowUpDownIcon className="h-4 2-4" />
                                    <span className="text-[16px] font-medium">Sort By</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align = "end" className="w-50">
                                <DropdownMenuRadioGroup value = {sort} onValueChange = {(value) => setSort(value)}>
                                    {sortOptions.map(sortItem => <DropdownMenuRadioItem value = {sortItem.id} key={sortItem.id}>{sortItem.label}</DropdownMenuRadioItem>)}
                                </DropdownMenuRadioGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <span className="text-sm text-gray-900 font-bold">{studentViewCoursesList === 0 ? 0 : studentViewCoursesList.length} results</span>
                    </div>
                    <div className="space-y-4">
                        {studentViewCoursesList && studentViewCoursesList.length > 0 ?
                        studentViewCoursesList.map(courseItem => (
                            <Card onClick = {()=> handleCourseNavigate(courseItem?._id)}  className="cursor-pointer">
                                <CardContent className="flex gap-4 p-4">
                                    <div className="w-48 h-32 shrink-0" >
                                        <img src={courseItem?.image} className="w-full h-full object-cover"/>
                                    </div>
                                    <div className="flex-1">
                                        <CardTitle className={"text-xl mb-2"}>{courseItem?.title}</CardTitle>
                                        <p className="text-sm text-gray-600 mb-1">Created By <span className="font-bold">{courseItem?.instructorName.toUpperCase()}</span></p>
                                        <p className="text-[18px] mt-3 mb-2 text-gray-600">
                                            {
                                                `${courseItem?.curriculum.length} ${courseItem?.curriculum.length <=1 ? "Lecture" : "Lectures"}  - ${courseItem?.level.toUpperCase()}`
                                            }
                                        </p>
                                        <p className="font-bold text-lg">
                                            ${courseItem.pricing}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        )) : 
                        loading ? <h1>Loading....</h1> : <h1 className="font-extrabold text-4xl">No courses Available</h1>
                        }
                    </div>
                </main>
            </div>
        </div>
    )
}


export default StudentViewCoursesPage