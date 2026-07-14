import { getFromSession } from "./session";
import axios from "axios";
import { useEffect, useState } from "react";
import BlogPostCard from "./blogPostCard";

const BlogsPage = () => {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const user = getFromSession("user");

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get(
          "http://localhost:4000/api/v1/blogs/getAllBlogs",
          {
            headers: {
              Authorization: `Bearer ${user?.access_token}`,
            },
          }
        );
        setBlogs(response.data);
      } catch (error) {
        console.error("Error fetching blogs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-gray-600">
        Loading blogs...
      </div>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">All Blogs</h1>

      {blogs && blogs.length > 0 ? (
        <div className="space-y-6">
          {blogs.map((blog) => (
            <BlogPostCard key={blog._id} blog={blog} />
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-500">
          <p>No blogs found.</p>
        </div>
      )}
    </main>
  );
};

export default BlogsPage;