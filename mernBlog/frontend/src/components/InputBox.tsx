import { Eye, EyeOff } from "lucide-react"
import { useState } from "react"

interface Props {
    type: string,
    name: string,
    placeholder?: string,
    value?: string,
    icon?: React.ElementType,
    className?: string
}

const InputBox = ( {type, name, placeholder, value, icon, className} : Props ) => {

    const [pass, showPass] = useState(false);

    return (
        <>
            <input 
                type = {pass ? "text" : type}
                name= {name}
                placeholder= {placeholder}
                value= {value}
                className={className}
            />


            
                {type === "password" &&
                    <button type="button" onClick={() => showPass(!pass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"> 
                    {pass ? <EyeOff size={20}/> : <Eye size={20}/>}
                    </button>
                }
            
        </>
    )
}

export default InputBox