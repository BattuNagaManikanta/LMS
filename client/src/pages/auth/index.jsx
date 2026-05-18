import CommonForm from "@/components/common-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { signInFormControls, signUpFormControls } from "@/config";
import { AuthContext } from "@/context/auth-context";
import { GraduationCap } from "lucide-react";
import { useContext, useState } from "react";
import { Link } from "react-router-dom";



function AuthPage(){

    const [activeTab,setActiveTab] = useState("signin");

    const {signInFormData ,
            setSignInFormData,
            signUpFormData , 
            setSignUpFormData,
            handleRegisteredUser,
            handleLoginUser
        } = useContext(AuthContext);
    
    
    function handleTabChange(value){
        setActiveTab(value);
    }

    function checkIfSignInFormIsValid(){
        return (
            signInFormData?.userEmail?.trim() === "" || signInFormData?.password?.trim() === ""
        )
    }

    function checkIfSignUpFormIsValid(){
        return (
            signUpFormData?.userEmail?.trim() === "" || signUpFormData?.password?.trim() === "" || signUpFormData?.userName?.trim() === ""
        )
    }

    return(
       <div className="flex flex-col min-h-screen">
        <header className="px-4 lg:px-6 h-14 flex items-center border-b">
            <Link to={"/auth"} className="flex gap-2 items-center">
                <GraduationCap className="h-10 w-10"/>
                <span className="font-extrabold">LMS learn</span>
            </Link>
        </header>
        <div className="flex items-center min-h-screen justify-center">
            <Tabs
            value = {activeTab}
            defaultValue = "signin"
            onValueChange = {handleTabChange}
            className = "w-full max-w-md"
            >
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value = {"signin"}>Sign In</TabsTrigger>
                    <TabsTrigger value = {"signup"}>Sign Up</TabsTrigger>
                </TabsList>
                <TabsContent value = 'signin'>
                    <Card className='p-6 space-y-4'>
                        <CardHeader>
                            <CardTitle>Sign in to your account</CardTitle>
                            <CardDescription>
                                Enter your email and password to access your acoount
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <CommonForm  
                            formControls={signInFormControls}
                            buttonText={"Sign In"}
                            formData = {signInFormData}
                            setFormData = {setSignInFormData}
                            isButtonDisabled = {checkIfSignInFormIsValid()}
                            handleSubmit={handleLoginUser}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value = 'signup'>
                    <Card className='p-6 space-y-4'>
                        <CardHeader>
                            <CardTitle>Create a new account</CardTitle>
                            <CardDescription>
                                Enter your details to get started
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <CommonForm  
                            formControls={signUpFormControls}
                            buttonText={"Sign Up"}
                            formData = {signUpFormData}
                            setFormData = {setSignUpFormData}
                            isButtonDisabled = {checkIfSignUpFormIsValid()}
                            handleSubmit={handleRegisteredUser}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
       </div> 
    )
}

export default AuthPage;