import express from 'express'
import protect from '../middleware/authMiddleware.js'
import {getUserBalance,changePassword,changeTransactionPin,logout,getNotification,toggleNotifications,getAllUsers} from '../controllers/userController.js'

const router=express.Router()

router.get('/notifications',protect,getNotification)

router.post('/notifications/toggle',protect,toggleNotifications)

router.get('/balance',protect,getUserBalance)

router.post('/change-password',protect,changePassword)

router.post('/change-pin',protect,changeTransactionPin)

router.get('/users',protect,getAllUsers)

router.post('/logout',protect,logout)

export default router