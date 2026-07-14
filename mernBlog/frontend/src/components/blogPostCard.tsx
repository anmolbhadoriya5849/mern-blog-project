import { Card, CardHeader, CardContent, CardFooter } from "./ui/card";
import { MessageCircle, Heart } from "lucide-react";
import { Link } from "react-router-dom";

interface Blog {
  author: {
    personal_info: {
      fullname: string;
      profile_img: string;
    };
  };
  username: string;
  _id: string;
  title: string;
  banner: string;
  des: string;
  tags: string[];
  activity: {
    likes: number;
    comments: number;
    reads: number;
    parentComments: number;
  };
  publishedAt: string;
}

interface BlogPostCardProps {
  blog: Blog;
}

export default function BlogPostCard({ blog }: BlogPostCardProps) {
  const {
    author,
    _id,
    username,
    title,
    banner,
    des,
    activity,
    publishedAt,
  } = blog;

  const { fullname, profile_img } = author.personal_info;

  return (
    <Link to={`/blog/${_id}`} className="block mb-4">
      <Card className="flex w-full flex-row overflow-hidden border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 bg-white">
        {/* Content Left */}
        <CardContent className="flex-1 p-4">
          <h2 className="text-lg font-semibold text-gray-900 line-clamp-2 mb-1">
            {title}
          </h2>
          <p className="text-gray-600 text-sm line-clamp-3 mb-2">{des}</p>
          <div className="flex items-center gap-3">
            <img
              src={profile_img}
              className="w-8 h-8 rounded-full object-cover"
            />
            <div>
              <p className="font-medium text-sm text-gray-900">{fullname}</p>
              <p className="text-xs text-gray-500">
                @{username} · {publishedAt}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Heart size={14} />
              <span>{activity.likes}</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageCircle size={14} />
              <span>{activity.comments}</span>
            </div>
          </div>
        </CardContent>

        {/* Thumbnail Right */}
        {banner && (
          <div className="w-24 h-24 flex-shrink-0 overflow-hidden m-4 rounded">
            <img
              src={banner}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </Card>
    </Link>
  );
}