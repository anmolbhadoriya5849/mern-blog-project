import logo from "@/imgs/logo.png"
import { Link, useNavigate } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { UploadCloud } from "lucide-react"; // An icon for our upload area
import uploadImage from "./cloudinary";
import toast, { Toaster } from "react-hot-toast";
import { UserContext } from "@/context/UserContext";
//quill import
import { useQuill } from 'react-quilljs';
import 'quill/dist/quill.snow.css'; 
import axios from "axios";


const BlogEditor = () => {

    const { userAuth } = useContext(UserContext);
    const navigate = useNavigate();

    const [blog, setBlog] = useState({
        title: '',
        banner: '', // This will hold the final Cloudinary URL
        content: '',
        des: '', // For the blog description
        tags: [], // For the blog tags
    });


    // --- STEP 1: STATE FOR THE IMAGE PREVIEW ---
    // We need a place to store the banner image the user selects.
    const [banner, setBanner] = useState<File | null>(null);

    const [bannerPreview, setBannerPreview] = useState<string | null>(null);

    const { quill, quillRef } = useQuill({
        theme: "snow",
        placeholder: "Write something interesting...",
    });

    useEffect(() => {
        if(quill){
            quill.on("text-change", () => {
                setBlog((prevBlog) => {
                    return {
                        ...prevBlog,
                        content: quill.root.innerHTML
                    }
                })
            })
        }
    }, [quill])

    const handleBannerUpload = (e : any) => {
        // This function runs when the user selects a file.
        const file = e.target.files[0];

        if (file) {

            setBanner(file);

            // We use FileReader to get a temporary URL for the image
            // so we can show a preview without uploading it to the server yet.

            const reader = new FileReader();
            reader.onload = () => {
                if(typeof reader.result === "string") {
                    setBannerPreview(reader.result);
                }
            };
            reader.readAsDataURL(file);

            // uploadImage(file)
            // .then(url => {
            //     setBanner(url);
            // })
            // .catch(error => {
            //     console.error("Error uploading image:", error);
            // });
        }
    };

    const handleTitleChange = (e : any) => {
        e.target.style.height = "auto";
        e.target.style.height = `${e.target.scrollHeight}px`;
        setBlog((prevBlog) => {
            return {
                ...prevBlog,
                title: e.target.value
            }
        })
    }

    const handlePublish = async () => {
        if(!banner || !blog.title.trim() || !blog.content.trim()) {
            toast.error("Please fill all the fields");
            return;
        }

        const toastId = toast.loading("Publishing...");

        try {
            const bannerUrl = await uploadImage(banner, userAuth?.access_token);

            console.log("Banner URL" ,bannerUrl);

            const payload = {
                ...blog,
                banner: bannerUrl
            }

            await axios.post("http://localhost:4000/api/v1/blogs/publishBlog", payload, {
                headers : {
                    'Authorization': `Bearer ${userAuth?.access_token}`
                }
            })

            toast.dismiss(toastId);
            toast.success("Published");

            navigate("/");

            console.log("Banner URL:", bannerUrl);
        } catch (error) {
            toast.dismiss(toastId);
            toast.error("Banner upload failed");
            console.error("Banner upload failed:", error);
        }


    }

    return (
        <div>
            <Toaster />
            <nav className="navbar">
                {/* Left Side: Logo and Status */}
                <div className="flex items-center gap-4">
                    <Link to="/" className="flex-none">
                        <img src={logo} alt="BlogSite Logo" className="w-10 h-10" />
                    </Link>
                    <Link to="/" className="no-underline">
                        <h1 className="text-2xl font-bold hidden md:block">BlogSite</h1>
                    </Link>
                </div>

                {/* Right Side: Action Buttons and User Profile */}
                <div className="flex items-center gap-4">
                    <button 
                        className="btn btn-light"
                        onClick={handlePublish}
                    >
                        <span>Publish</span>
                    </button>

                    <button className="btn btn-dark text-gray-500 hover:text-gray-800 transition-colors">
                        <span>Save Draft</span>
                    </button>
                </div>
            </nav>

                <section className="mx-auto max-w-4xl py-4">
                    {/* --- STEP 2: THE BANNER UPLOADER UI --- */}
                    <div className="relative aspect-video bg-gray-100 border-4 border-gray-200 border-dashed rounded-xl flex items-center justify-center">
                        
                        {/* If a banner has been selected, show it. */}
                        {bannerPreview ? (
                            <img src={bannerPreview} alt="Blog Banner" className="w-full h-full object-cover" />
                        ) : (
                            // Otherwise, show the "Upload Banner" prompt.
                            <div className="text-center text-gray-500">
                                <UploadCloud className="mx-auto h-12 w-12" />
                                <p className="mt-2 font-semibold">Upload Banner</p>
                                <p className="text-xs text-gray-400">Recommended aspect ratio: 16:9</p>
                            </div>
                        )}

                        {/* --- STEP 3: THE HIDDEN INPUT & THE CLICKABLE LABEL --- */}
                        {/* This label is stretched to cover the entire container */}
                        <label 
                            htmlFor="banner-upload"
                            className="absolute inset-0 cursor-pointer"
                        ></label>
                        <input 
                            type="file" 
                            id="banner-upload" 
                            accept="image/*" 
                            onChange={handleBannerUpload}
                            className="hidden" 
                        />
                    </div>

                        <textarea
                            placeholder="Blog Title"
                            className="text-4xl font-medium w-full h-20 outline-none resize-none mt-10 leading-tight placeholder:opacity-40"
                            onChange={handleTitleChange}
                        ></textarea>

                        <textarea
                            placeholder="A short description of your blog post"
                            maxLength={200} // Good practice to set a character limit for descriptions
                            className="text-xl w-full h-20 outline-none resize-none mt-4 leading-tight placeholder:opacity-40"
                            onChange={(e) => setBlog({ ...blog, des: e.target.value })}
                        ></textarea>

                        <hr className="w-full opacity-10 my-5" />

                        <div className="min-h-[500px]">
                            <div ref={quillRef} />
                        </div>

                </section>

        </div>
    );
}

export default BlogEditor;

