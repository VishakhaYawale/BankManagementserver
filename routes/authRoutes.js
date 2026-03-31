import express,{Router} from 'express'
import {registerUser,verifyOTP,loginUser,getMe,forgotPassword,resetPassword} from "../controllers/authController.js"
import protect from '../middleware/authMiddleware.js'

const router=express.Router()

router.post('/register',registerUser)

router.post('/verify-otp',verifyOTP)

router.post('/login',loginUser)

router.get('/me',protect,getMe)

router.post('/forgot-password',forgotPassword)

router.post('/reset-password/:token',resetPassword)

export default router