import { Router } from "express";
import { registerUser, loginUser, verifyOtpAndLogin, uploadBanner } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router.route("/").get((req, res) => {
    return res.status(200).json({ message: "User router is working!" });
});

router.route('/register').post(registerUser);
router.route('/login').post(loginUser);
router.route('/verify-email').post(verifyOtpAndLogin);
router.post('/upload-banner', upload.single('banner'), uploadBanner);

export default router;