import { Router } from "express";
import { commentOnBlog, deleteComment, getAllComments, replyOnComment, updateComment } from "../controllers/comment.controller.js";
import verifyJwt from "../middlewares/auth.middleware.js";

const router = Router();


router.route('/commentBlog/:id').put(verifyJwt, commentOnBlog);
router.route('/getAllComments/:id').get(verifyJwt, getAllComments);
router.route('/deleteComment/:id').delete(verifyJwt, deleteComment);
router.route('/replyOnComment/:id').put(verifyJwt, replyOnComment);
router.route('/updateComment/:id').patch(verifyJwt, updateComment);
router.route('/comments/:parentId/getReplies').get(verifyJwt, getAllComments);

export default router;