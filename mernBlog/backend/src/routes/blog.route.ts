import { Router } from "express";
import { publishBlog, getAllBlogs, getBlogById, deleteBlog, upadateBlog, likeUnlikeBlog, incrementView } from "../controllers/blog.controller.js";
import verifyJwt from "../middlewares/auth.middleware.js";


const router = Router();

router.route('/publishBlog').post(verifyJwt, publishBlog);
router.route('/getAllBlogs').get(verifyJwt, getAllBlogs);
router.route('/getBlog/:id').get(verifyJwt, getBlogById);
router.route('/deleteBlog/:id').delete(verifyJwt, deleteBlog);
router.route('/updateBlog/:id').put(verifyJwt, upadateBlog);
router.route('/likeBlog/:id').put(verifyJwt, likeUnlikeBlog);
router.route('/incrementView/:id').patch(verifyJwt, incrementView);


export default router;