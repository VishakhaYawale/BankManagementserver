import express from 'express'
import dotenv from 'dotenv'
import connectDB from './config/db.js'
import cors from 'cors'
import authRoutes from './routes/authRoutes.js'
import transactionRoutes from './routes/transactionRoutes.js'
import userRoutes from './routes/userRoutes.js'
dotenv.config()

const app=express()


const port=process.env.port || 5000
connectDB()

app.use(express.json())
app.use(cors())

app.use('/api/auth',authRoutes)
app.use('/api/transactions',transactionRoutes)
app.use('/api/user',userRoutes)


app.listen(port,()=>{
    console.log(`server is listening at ${port}`)
})