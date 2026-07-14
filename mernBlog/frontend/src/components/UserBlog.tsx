import { UserContext } from "@/context/UserContext";
import axios from "axios";
import { useContext, useEffect, useState } from "react";
import { data, useParams } from "react-router-dom";
import CommentSidebar from "./commentSidebar";

type Props = {
  title: string;
  des: string;
  banner: string;
  content: string;
  author: {
    personal_info: {
      fullname: string;
      profile_img: string;
      username: string;
    };
    _id: string;
  };
  activity: {
    likes: number;
    comments: number;
    reads: number;
    parentComments: number;
  };
};

function UserBlog() {
  const { id } = useParams();
  const { userAuth } = useContext(UserContext);

  const [blog, setBlog] = useState<Props | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [showComment, setShowComment] = useState(false);

  const [reads, setReads] = useState(blog?.activity?.reads || 0);


useEffect(() => {
  
   const incrementView = async () => {
      try {
        
        if(!sessionStorage.getItem(`viewed_${id}`)){
          
          const { data } = await axios.patch(`http://localhost:4000/api/v1/blogs/incrementView/${id}`, {}, {
            headers: {
              Authorization: `Bearer ${userAuth?.access_token}`,
            },
          });
          
          sessionStorage.setItem(`viewed_${id}`, "true");
          setReads(data?.reads || 0);
          console.log("View count incremented:", data);
        }

      } catch (error) {
        console.error("Error incrementing view count:", error);
      }
   }

   incrementView();

}, [id, userAuth]);

  useEffect(() => {
    if (!userAuth || !userAuth.access_token) return;

    const fetchBlog = async () => {
      try {
        const { data } = await axios.get(
          `http://localhost:4000/api/v1/blogs/getBlog/${id}`,
          {
            headers: {
              Authorization: `Bearer ${userAuth.access_token}`,
            },
          }
        );
        setBlog(data);
      } catch (error) {
        console.error("Error fetching blog:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id, userAuth]);

  if (loading) return <div className="text-center py-10">Loading blog...</div>;
  if (!blog) return <div className="text-center py-10">Blog not found</div>;

  const { title, des, banner, content, author, activity } = blog;

  const handleCommentClick = async () => {
    setShowComment((prev) => !prev);
  };

  return (

    <div className="max-w-4xl mx-auto py-10 px-4 text-gray-900">

      {showComment && (
      <CommentSidebar
        blogId={id as string}
        onClose={() => setShowComment(false)}
      />
    )}


      {/* Banner */}
      <img
        src={banner}
        alt={title}
        className="w-full max-h-[450px] object-contain rounded-lg shadow-md mb-6 bg-gray-50"
      />

      {/* Title & Description */}
      <h1 className="text-3xl font-bold mb-2">{title}</h1>
      <p className="text-gray-600 text-lg mb-6">{des}</p>

      {/* Author Info */}
      <div className="flex items-center gap-3 mb-8">
        <img
          src={author.personal_info.profile_img}
          alt={author.personal_info.fullname}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div>
          <p className="font-semibold">{author.personal_info.fullname}</p>
          <p className="text-sm text-gray-500">@{author.personal_info.username}</p>
        </div>
      </div>

      {/* Content */}
      <div
        className="prose max-w-none prose-gray"
        dangerouslySetInnerHTML={{ __html: content }}
      />

      {/* Stats */}
      <div className="flex items-center justify-between mt-10 text-gray-600 border-t pt-4">
        <p className="cursor-pointer">❤️ {activity.likes} Likes</p>
        <p className="cursor-pointer" onClick={() => handleCommentClick()}>💬 {activity.comments} Comments</p>
        <p className="cursor-pointer">👀 {reads} Reads</p>
      </div>
    </div>
  );
}

export default UserBlog;