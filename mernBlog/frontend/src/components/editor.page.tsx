import { UserContext } from "@/context/UserContext";
import { useContext, useState } from "react";
import { Navigate } from "react-router-dom";
import BlogEditor from "./blogEditor.tsx";
import Publish from "./publish.tsx";


const EditorPage = () => {

    const { userAuth: {access_token} } = useContext(UserContext);
    const [editorState, setEditorState] = useState<string>('editor');

    return (
        
        <div> 
            {access_token === null ? <Navigate to="/login" /> 
                :
                (
                    <div>
                        {editorState === 'editor' ? <BlogEditor /> : <Publish />}
                    </div>
                )
            }
        </div>
    )
}

export default EditorPage;