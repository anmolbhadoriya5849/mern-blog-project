import { Link, Outlet } from "react-router-dom";
import { NotebookPen } from "lucide-react";
import logo from "../imgs/logo.png";
import { useContext, useEffect, useRef, useState } from "react";
import { UserContext } from "@/context/UserContext";
import Navigation from "./userNavigation.tsx";

const Navbar = () => {

    const { userAuth } = useContext(UserContext);
    
    // Step 2: Now that you have the userAuth object, get the access_token from it.
    const access_token = userAuth?.access_token;
    const profile_img = userAuth?.profile_img;

    console.log(profile_img);
    

    const [isOpen, setIsOpen] = useState<Boolean>(false);
    const dropDownRef = useRef<HTMLDivElement>(null);   


    useEffect(() => {

        const handleClickOutside = (event: MouseEvent) => {
            if (dropDownRef.current && !dropDownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('click', handleClickOutside);
        return () => {
            document.removeEventListener('click', handleClickOutside);
        };

    },[]);

  return (
    <>
        <nav className="navbar">
            {/* LEFT SIDE: Logo and Site Name */}
            <div className="flex items-center gap-4">
            <Link to="/" className="flex-none">
                <img src={logo} alt="BlogSite Logo" className="w-10 h-10" />
            </Link>
            <Link to="/" className="no-underline">
                <h1 className="text-2xl font-bold hidden md:block">BlogSite</h1>
            </Link>
            </div>

            {/* RIGHT SIDE: Action Buttons */}
            <div className="flex items-center gap-3 md:gap-6">
            <Link to="/editor" className="hidden md:flex items-center gap-2 p-2 rounded-md hover:bg-gray-100">
                <NotebookPen size={20} className="text-gray-600"/>
                <p className="text-gray-700">Write</p>
            </Link>

            {/* Now this conditional logic will work perfectly */}
            {access_token ? (

                <div ref={dropDownRef} className="relative">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-10 h-10 rounded-full overflow-hidden"
                >
                    <img src={profile_img} alt="Profile" className="w-10 h-10 rounded-full" />
                </button>

                {isOpen && (
                    <div className="absolute top-full right-0 mt-2 z-50">
                        <Navigation closeDropdown={() => setIsOpen(false)} />
                    </div>
                )}
                </div>

            ) : (
                <>
                    <Link to="/login" className="btn btn-light">
                        Log In
                    </Link>
                    <Link to="/register" className="btn btn-dark hidden md:block">
                        Sign Up
                    </Link>
                </>
            )}
            
            </div>
        </nav>

        {/* This allows child routes to be rendered */}
        <Outlet />
    </>
  );
};

export default Navbar;
