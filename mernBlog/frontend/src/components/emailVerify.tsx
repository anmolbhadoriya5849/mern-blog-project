import { useContext, useState } from 'react';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
    InputOTPSeparator,
} from '@/components/ui/input-otp'; // Corrected the import path for ShadCN UI
import { Lock } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { UserContext } from '@/context/UserContext';
import { storeInSession } from './session';

const EmailVerify = ({ email = "your-email@example.com" }) => {
    // We only need ONE state variable for the entire OTP value.
    // The library handles the individual boxes for us.
    const [otp, setOtp] = useState("");
    const navigate = useNavigate();

    const { setUserAuth } = useContext(UserContext)

    const handleSubmit = async (event: any) => {
        event.preventDefault();

        if (otp.length < 6) {
            alert("Please enter the complete 6-digit code.");
            return;
        }

        console.log("Verifying OTP:", otp);

        // --- THIS IS WHERE YOU CALL YOUR BACKEND ---
        try {
            const response = await axios.post('http://localhost:4000/api/v1/users/verify-email', {email, otp});
        
            const {user} = response.data;
            console.log(user);
            console.log("Verification successful:", user);
            toast("Email verified successfully!");

            storeInSession('user', {...user});
            setUserAuth({...user});

            navigate('/'); // Redirect to home or login page after successful verification

        } catch (error: any) {
            console.error("Verification error:", error);
             if (error.response && error.response.data && error.response.data.message) {
                toast(error.response.data.message); // Show the specific error from your backend
            } else {
                toast("An error occurred. Please try again."); // Generic fallback
            }
        }
    };

    return (
        <>
        <Toaster position="top-center" />
        <div className="min-h-screen flex items-center justify-center bg-gray-50 font-sans">
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
                <div className="flex flex-col items-center mb-6">
                    <div className="bg-blue-100 p-3 rounded-full mb-4">
                        <Lock className="text-blue-500" size={24} />
                    </div>
                    <h2 className="text-2xl font-bold mb-2 text-gray-800">Check your email</h2>
                    <p className="text-gray-500 text-center">Enter the 6-digit code we sent to <span className="font-medium text-gray-700 block">{email}</span></p>
                </div>

                {/* It manages the state and logic for you. */}
                <InputOTP
                    maxLength={6}
                    value={otp}
                    onChange={(newOtp) => setOtp(newOtp)}
                >
                    <InputOTPGroup className="flex justify-center items-center mx-15">
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        {/* Optional: Add a separator for visual grouping */}
                        <InputOTPSeparator className="mx-2" />
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                    </InputOTPGroup>
                </InputOTP>

                <button
                    type="submit"
                    className="mt-8 w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 transition-colors text-base font-semibold"
                >
                    Verify
                </button>
            </form>
        </div>
        </>
    );
};

export default EmailVerify;

