import { Button } from "../ui/button"
import FormControls from "./form-controls"

function CommonForm({handleSubmit , buttonText,formControls = [] , formData,setFormData,isButtonDisabled = false}){
    
    return (
        <form onSubmit={handleSubmit}>
            {/* render form control here */}            
            <FormControls  formControls={formControls} formData={formData} setFormData={setFormData}/>
            <Button disabled = {isButtonDisabled} className="mt-5 w-full" type = "submit">{buttonText || "submit"}</Button>
        </form>
    )
}


export default CommonForm