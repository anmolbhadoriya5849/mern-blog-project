import { UserContext } from "@/context/UserContext";
import axios from "axios";
import { useContext, useEffect, useState } from "react";
import { Trash2, Pencil } from "lucide-react";

// --- Helper component for Icons ---
// Using SVGs directly is a common and efficient way to handle icons in React.
const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
);

const MoreIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
    </svg>
);


const CommentSidebar = ({blogId, onClose}: {blogId: string, onClose: () => void}) => {
    const [newComment, setNewComment] = useState("");
    const { userAuth } = useContext(UserContext);
    const [commentsData, setCommentsData] = useState<any[]>([]);
    const [openMoreId, setOpenMoreId] = useState<string | null>(null);
    const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
    const [editingCommentText, setEditingCommentText] = useState<string>("");

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const { data } = await axios.get(
          `http://localhost:4000/api/v1/comments/getAllComments/${blogId}`,
          {
            headers: {
              Authorization: `Bearer ${userAuth?.access_token}`,
            },
          }
        );

        if(data){
            setCommentsData(data || []);
        }
        
      } catch (err) {
        console.error("Error fetching comments", err);
      }
    };

    fetchComments();
  }, [blogId, userAuth]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as HTMLElement;

    // Check if the click was inside a comment menu or its button
        if (!target.closest('.comment-menu') && !target.closest('.more-button')) {
            setOpenMoreId(null); // Close menu
        }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    }
  }, []);

  const handleRespond = async () => {
    if(!newComment.trim()) return;

    try {
        
        const payload = {
            comment: newComment,
        }

        const { data } = await axios.put(`http://localhost:4000/api/v1/comments/commentBlog/${blogId}`, payload, {
            headers: {
                'Authorization': `Bearer ${userAuth?.access_token}`
            }
        })

        setNewComment("");

        setCommentsData(prev => [data.comment, ...prev]);

        return;

    } catch (error) {
        console.error("Error adding comment", error);
    }
  }

  const handleMore = (id: any) => {

       if(id===openMoreId){
        setOpenMoreId(null);
       }
       else{
        setOpenMoreId(id);
       }
  }

  const handleEdit = (id: string) => {
    
    const commentToEdit = commentsData.find((c) => c._id === id);

    if(!commentToEdit) return;

    setEditingCommentId(id);
    setEditingCommentText(commentToEdit.comment);

    setOpenMoreId(null);

  }

  const handleSaveEdit = async (id : string) => {
    try {
        
        const payload = {
            comment: editingCommentText,
        }

        const { data } = await axios.patch(`http://localhost:4000/api/v1/comments/updateComment/${id}`, payload, {
            headers: {
                'Authorization': `Bearer ${userAuth?.access_token}`
            }
        })

        setCommentsData(prev => prev.map(c => c._id === id ? {...c, comment: data.comment.comment} : c));
        setEditingCommentId(null);
        setEditingCommentText("");

        return;

    } catch (error) {
        console.error("Error editing comment", error);
    }
  }

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditingCommentText("");
  }

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this comment?");

    if(!confirmDelete) return;

    try {
        
        await axios.delete(`http://localhost:4000/api/v1/comments/deleteComment/${id}`, {
            headers: {
                'Authorization': `Bearer ${userAuth?.access_token}`
            }
        })

        setCommentsData(prev => prev.filter(c => c._id !== id));

        return;

    } catch (error) {
        console.error("Error deleting comment", error);
    }
  }

    return (
        // The main container for the sidebar.
        // `fixed`: This is the magic part. It makes the sidebar stay in one place even when you scroll the main page.
        // `top-0 right-0`: Pins it to the top-right corner of the screen.
        // `h-screen`: Makes it take up the full height of the screen.
        // `w-[400px]`: Sets a fixed width. Medium's is around this size.
        // `bg-white`: Gives it a white background.
        // `border-l`: Adds a subtle border on the left to separate it from the main content.
        // `flex flex-col`: This makes the items inside stack vertically (header, then input, then comments).
        // `overflow-y-auto`: CRUCIAL! This adds a scrollbar *only* inside the sidebar if the comments are too long to fit.
        <div className="fixed right-0 h-screen w-[400px] bg-white border-l border-gray-200 flex flex-col shadow-lg">

            {/* ====== 1. Header Section ====== */}
            <div className="flex justify-between items-center p-4 border-b border-gray-200">
                <h2 className="font-semibold text-lg">Responses</h2>
                <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
                    <CloseIcon />
                </button>
            </div>

            {/* ====== 2. New Comment Input Section ====== */}
            <div className="p-4 border-b border-gray-200">
                <div className="flex items-start space-x-3">
                     {/* A placeholder for the user's avatar */}
                    {/* <img className="w-8 h-8 rounded-full" src={comment.commented_by.personal_info.profile_img} alt="Your avatar" /> */}
                    <div className="flex-1">
                        <textarea
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out text-sm"
                            rows={3}
                            placeholder="What are your thoughts?"
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                        />
                        <div className="flex justify-end items-center mt-2 space-x-3">
                            <button className="text-sm text-gray-600 hover:text-gray-900">Cancel</button>
                            <button
                            onClick={handleRespond}
                            className="bg-green-600 text-white rounded-full px-4 py-1.5 text-sm font-semibold hover:bg-green-700 disabled:opacity-50" disabled={!newComment}>
                                Respond
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* ====== 3. Comment List Section ====== */}
            <div className="flex-grow overflow-y-auto">
                <div className="p-4">
                    <button className="text-sm font-semibold text-gray-700">MOST RELEVANT</button>
                </div>

                {/* This is the cool React part. We `map` (loop) through our fake `comments` array. */}
                {/* For each comment object in the array, it creates the block of HTML below. */}
                {/* This means you don't have to write the HTML for every single comment by hand. */}
                {commentsData.length === 0 ? (<p>No Comment Found</p>) : commentsData.map((comment) => (
                    <div key={comment._id} className="relative p-4 border-t border-gray-200">
                        <div className="flex justify-between items-start">
                             {/* Comment author info */}
                            <div className="flex items-center space-x-3">
                                <img src={comment.commented_by.personal_info.profile_img} alt={comment.author} className="w-8 h-8 rounded-full" />
                                <div>
                                    <p className="font-semibold text-sm">{comment.commented_by.personal_info.fullname}</p>
                                    <p className="text-xs text-gray-500">{comment.createdAt}</p>
                                </div>
                            </div>

                            <div className="relative">
                            {/* More options button */}
                                <button onClick={() => handleMore(comment._id)} className="text-gray-500 hover:text-gray-800 more-button">
                                    <MoreIcon />
                                </button>

                                {/* Conditional menu */}
                                {openMoreId === comment._id && (
                                        // 3. Position it relative to the anchor and give it a professional look
                                        <div onClick={(e) => e.stopPropagation()} className="comment-menu absolute right-2 mt-1 w-36 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                                            <button onClick={() => handleEdit(comment._id)} className="w-full text-left flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                                <Pencil size={14} />
                                                Edit
                                            </button>
                                            <button onClick={() => handleDelete(comment._id)} className="w-full text-left flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50">
                                                <Trash2 size={14} />
                                                Delete
                                            </button>
                                        </div>
                                    )}
                            </div>
                        </div>

                         {/* Comment text */}
                        {editingCommentId === comment._id ? (
                            <>
                                <div className="mt-3">
                                    <textarea
                                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 text-sm"
                                    rows={2}
                                    value={editingCommentText}
                                    onChange={(e) => setEditingCommentText(e.target.value)}
                                    />
                                    <div className="flex justify-end mt-2 space-x-2">
                                    <button
                                        onClick={handleCancelEdit}
                                        className="text-sm text-gray-600 hover:text-gray-900"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={() => handleSaveEdit(comment._id)}
                                        className="bg-green-600 text-white rounded-full px-3 py-1 text-sm font-semibold hover:bg-green-700"
                                    >
                                        Save
                                    </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <p className="mt-3 text-sm text-gray-800 leading-relaxed">
                                {comment.comment}
                            </p>
                        )}

                         {/* Comment actions (Reply, etc.) */}
                        <div className="flex items-center mt-3 space-x-4">
                            <button className="text-sm text-gray-600 hover:text-gray-900">Reply</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CommentSidebar;

