import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Textarea } from "../ui/textarea";



function FormControls({formControls = [] , formData , setFormData}){

    function renderComponentByType(getControlItem){
        let element = null;
        const currentControlItemValue  = formData[getControlItem.name] || "";
        switch (getControlItem.componentType) {
            case 'input':
                return element = <Input className=""
                    id = {getControlItem.name}
                    value = {currentControlItemValue}
                    onChange = {(e) => setFormData({
                        ...formData,
                        [getControlItem.name] : e.target.value
                    })}
                    name = {getControlItem.name}
                    placeholder = {getControlItem.placeholder}
                    type={getControlItem.type}
                />
                break;
            case 'select':
                return element = <Select className = "w-full"
                    onValueChange = {(value)=>{
                        setFormData({
                            ...formData,
                            [getControlItem.name] : value
                        })
                    }}
                    value = {currentControlItemValue}
                    >
                    <SelectTrigger>
                        <SelectValue placeholder = {getControlItem.label}/>
                    </SelectTrigger>
                    <SelectContent>
                        {getControlItem.options && getControlItem.options.length > 0 ?
                            (getControlItem.options.map(optionItem => 
                            <SelectItem key={optionItem.id} value = {optionItem.id}>{optionItem.label}</SelectItem> ) )
                            : null
                        }
                    </SelectContent>
                </Select>
                break;
            case 'textarea':
                return element = <Textarea
                    id = {getControlItem.name}
                    name = {getControlItem.name}
                    placeholder = {getControlItem.placeholder}
                    value = {currentControlItemValue}
                    onChange = {(e) => setFormData({
                        ...formData,
                        [getControlItem.name] : e.target.value
                    })}
                />
                break;
            default:
                return element = <Input 
                    id = {getControlItem.name}
                    name = {getControlItem.name}
                    placeholder = {getControlItem.placeholder}
                    type={getControlItem.type}
                    value = {currentControlItemValue}
                    onChange = {(e) => setFormData({
                        ...formData,
                        [getControlItem.name] : e.target.value
                    })}
                />
                break;
        }
    }

    return (
        <div className="flex flex-col gap-3">
            {formControls.map(controlItem =>
                <div key={controlItem.name}>
                    <Label className="py-2" htmlFor = {controlItem.name}> {controlItem.label}</Label>
                    {
                        renderComponentByType(controlItem)
                    }
                </div>
            )}
        </div>
    );
}


export default FormControls;