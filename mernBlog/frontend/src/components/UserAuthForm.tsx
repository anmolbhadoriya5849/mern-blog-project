import { Mail, Key, User } from "lucide-react";
import googleLogo from "../imgs/google.png";
import { Link } from "react-router-dom";
import InputBox from "./InputBox";
import AnimationWrapper from "./pageFramerAni";
import { useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import toast, { Toaster } from 'react-hot-toast';
import { storeInSession } from './session.tsx'
import EmailVerify from "./emailVerify.tsx";
import { UserContext } from "@/context/UserContext.tsx";
import { useNavigate } from "react-router-dom";

interface Props {
  type: "login" | "register"; // It's better to be specific with types
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{6,}$/;

const UserAuthForm = ({ type }: Props) => {

    const formRef = useRef<HTMLFormElement>(null);
    const [showOtpInput, setShowOtpInput] = useState<Boolean>(false);
    const [userEmail, setUserEmail] = useState("");
    const { userAuth, setUserAuth } = useContext(UserContext);
    const navigate = useNavigate();

    useEffect(() => {
        if(userAuth?.access_token) {
            navigate("/");
        }
    }, [userAuth])

    const handleSubmit = (e : any) => {
        e.preventDefault();
        const form = formRef.current;
        if (!form) return;
        const formData = new FormData(form);

        const formValues = Object.fromEntries(formData.entries())
        const {fullname, email, password} = formValues

        if(!email || !password || (type === "register" && !fullname)) {
            toast.error("Please fill all the fields");
            return;
        }

        if(!emailRegex.test(email as string)) {
            toast.error("Please enter a valid email");
            return;
        }

        if(!passwordRegex.test(password as string)) {
            toast.error("Password must be at least 6 characters long, contain at least one uppercase letter and one number");
            return;
        }

        setUserEmail(email as string);

        // Now you can send formValues to your backend
        axios.post(`http://localhost:4000/api/v1/users/${type}`, formValues)
        .then(response => {
            // storeInSession('user',response.data.user);
            setShowOtpInput(true);
            toast.success(response.data.message);
            storeInSession('user', response.data.user);
            setUserAuth(response.data.user);
            
        })
        .catch(error => {
            console.error("There was an error!", error);
            if(error.response && error.response.data && error.response.data.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error("An error occurred in frontend. Please try again.");
            }
        });
    }

  return (
    <AnimationWrapper key={type}>
        <Toaster />
        <section className="flex items-center justify-center p-4">

            {type === "register" && showOtpInput ? <EmailVerify email={userEmail}/> 

            :(

        <div className="w-full max-w-sm">
            <h2 className="text-3xl font-bold text-center mb-6">
                {type === "register" ? "Join Us" : "Welcome Back"}
            </h2>

            <form ref={formRef} onSubmit={(e) => handleSubmit(e)}>
            {/* Container to position the icon */}

                {type === "register" && (
            <div className="relative mb-6">
                
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <InputBox
                    name="fullname"
                    type="text"
                    placeholder="Full Name"
                    className="w-full p-3 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>)}

            <div className="relative mb-4">
                {/* The icon is placed here */}
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                
                {/* The input with padding to make space for the icon */}
                <InputBox
                name="email"
                type="email"
                placeholder="Email"
                className="w-full p-3 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>
            <div className="relative mb-6">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <InputBox
                    name="password" 
                    type="password"
                    placeholder="Password"
                    className="w-full p-3 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>
                <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-md hover:bg-blue-700 transition mt-2">
                {type==="register" ? "Sign Up" : "Log In"}
            </button>

                <div className="flex items-center gap-2 my-5">
                <hr className="w-full border-gray-300"/>
                <span className="text-gray-500 text-sm">or</span>
                <hr className="w-full border-gray-300"/>
            </div>

                <button className="btn-dark w-full border border-gray-300 p-3 rounded-3xl hover:bg-gray-100 transition flex items-center justify-center gap-2">
                    <img src={googleLogo} alt="Google Logo" className="w-5 h-5"/>
                    Continue with Google
                </button>
            </form>

            <span className="text-sm text-gray-500 mt-4 block text-center">
            {type === "register" ? (
                <>
                Already have an account?{" "}
                <Link to="/login" className="text-blue-600 hover:underline">
                    Log In
                </Link>
                </>
            ) : (
                <>
                Don't have an account?{" "}
                <Link to="/register" className="text-blue-600 hover:underline">
                    Sign Up
                </Link>
                </>
            )}
            </span>
        </div>
)}
        </section>
    </AnimationWrapper>
  );
};

export default UserAuthForm;