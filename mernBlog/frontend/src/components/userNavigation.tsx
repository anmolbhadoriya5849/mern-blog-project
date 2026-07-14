import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { UserContext } from "@/context/UserContext";
import { User, LayoutDashboard, Settings, LogOut } from "lucide-react";

interface NavigationProps {
  closeDropdown: () => void;
}

const Navigation = ({closeDropdown} : NavigationProps) => {
    const { userAuth, logOutUser } = useContext(UserContext);
    const { username, fullname } = userAuth;
    const navigate = useNavigate();

    const handleLogout = () => {
        logOutUser();
        navigate('/');
    }

    return (
        <div className="w-56 bg-white/50 backdrop-blur-lg border border-white/20 rounded-xl shadow-lg">
            
            <div className="px-4 py-3 border-b border-white/20">
                <p className="font-semibold text-gray-900 truncate">{fullname}</p>
                <p className="text-sm text-gray-700">@{username}</p>
            </div>

            <div className="py-2">
                <Link to={`/user/${username}`} onClick={closeDropdown} className="flex items-center gap-3 px-4 py-2 text-gray-800 hover:bg-black/5 transition-colors duration-200 rounded-md mx-2">
                    <User size={16} className="text-gray-600" />
                    <span>Profile</span>
                </Link>
                <Link to="/dashboard/blogs" onClick={closeDropdown} className="flex items-center gap-3 px-4 py-2 text-gray-800 hover:bg-black/5 transition-colors duration-200 rounded-md mx-2">
                    <LayoutDashboard size={16} className="text-gray-600" />
                    <span>Dashboard</span>
                </Link>
                <Link to="/settings/edit-profile" onClick={closeDropdown} className="flex items-center gap-3 px-4 py-2 text-gray-800 hover:bg-black/5 transition-colors duration-200 rounded-md mx-2">
                    <Settings size={16} className="text-gray-600" />
                    <span>Settings</span>
                </Link>
            </div>

            <hr className="border-white/20" />

            <div className="py-2">
                <button onClick={handleLogout} className="w-[calc(100%-1rem)] mx-auto text-left flex items-center gap-3 px-4 py-2 text-red-500 hover:bg-red-500/10 transition-colors duration-200 rounded-md">
                    <LogOut size={16} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    )
}

export default Navigation;

