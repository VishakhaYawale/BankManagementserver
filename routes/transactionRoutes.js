import express,{Router} from 'express'
import protect from '../middleware/authMiddleware.js'
import {createTransaction,getTransactions,getTransactionDetails} from "../controllers/transactionController.js"


const router=express.Router()

router.post('/',protect,createTransaction)

router.get('/',protect,getTransactions)

router.get('/:transactionId',protect,getTransactionDetails)

export default router