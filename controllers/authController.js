import User from "../models/User.js";
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import dotenv from 'dotenv'
dotenv.config()
import crypto from 'crypto'
import nodemailer from 'nodemailer'
import sendEmail from "../utils/resetEmail.js"


const transporter=nodemailer.createTransport({
    service:'gmail',
    auth:{
        user:process.env.EMAIL,
        pass:process.env.EMAIL_PASSWORD
    }
})

function generateOTP(){
    return crypto.randomInt(100000,999999)
}
export const registerUser=async(req,res)=>{
    const{name,email,password,confirmPassword,transactionPin}=req.body

    try {
        if(password !==confirmPassword){
            return res.status(400).json({message:'Password does not match'})
        }

        const userExists=await User.findOne({email})

        if(userExists){
            return res.status(400).json({message:'User already exists'})
        }

        const hashedPassword=await bcrypt.hash(password,10)
        const hashedPin=await bcrypt.hash(transactionPin,10)

        const otp=generateOTP()
        const otpExpires=Date.now()+10*60*1000

        const user=await User.create({name,email,password:hashedPassword,transactionPin:hashedPin,otp,otpExpires,isVerified:false})

        const mailOptions={from:process.env.EMAIL,to:email,subject:'Your OTP code',text:`Your OTP code is ${otp}.It will expires in 10 minutes `}

        await transporter.sendMail(mailOptions)

        res.status(201).json({message:'OTP send to you email.Please Verify to complete registration'})
    } catch (error) {
        res.status(500).json({message:error.message})
    }
}

export const verifyOTP=async(req,res)=>{
    const{email,otp}=req.body

    try {
        const user=await User.findOne({email})

        if(!user){
            return res.status(404).json({message:"User not fouund"})
        }

        if(user.otp===otp && user.otpExpires>Date.now()){
            user.isVerified=true;
            user.otp=undefined;
            user.otpExpires=undefined;

            await user.save()

            const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{
                expiresIn:'30d',
            })

            res.json({
                _id:user._id,
                name:user.name,
                email:user.email,
                token,
                message:'Registration Successful'
            })
        }
        else{
            return res.status(400).json({message:'Invalid or expired OTP'})
        }
    } catch (error) {
        res.status(500).json({message:error.message})
    }
}

export const loginUser=async(req,res)=>{
    const{email,password}=req.body

    try {
        const user=await User.findOne({email})

        if(user && await bcrypt.compare(password,user.password)){
            const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{
                expiresIn:'30d'
            })

            res.json({_id:user._id,name:user.name,email:user.email,token,message:'Logged in Suceessfully'})
        }
    } catch (error) {
        res.status(500).json({message:error.message})
    }
}

export const forgotPassword=async(req,res)=>{
    const{email}=req.body

    const user= await User.findOne({email})


    if(!user) return res.status(404).send('User not found')

    const resetToken=crypto.randomBytes(20).toString('hex')
    user.resetPasswordToken=resetToken
    await user.save()

    const resetUrl=`http://yourfrontend.com/reset-password/${resetToken}`
    await sendEmail(email,'Password Reset',`Reset Your Password here ${resetUrl}`)

    res.send('Reset Link sent to your email')

}

export const resetPassword=async(req,res)=>{
    const{password}=req.body
    const user=await User.findOne({resetPasswordToken:req.params.token})

    if(!user){
        return res.status(400).send('Invalid token')
    }

    const hashedPassword=await bcrypt.hash(password,10)

    user.password=hashedPassword
    user.resetPasswordToken=undefined
    await user.save()

    res.send('Password has been reset Successfully')
}

export const getMe=async(req,res)=>{
    try {
        const user=req.user

        if(!user){
            return res.status(404).json({message:'User not Found'})
        }

        res.status(200).json(user)
    } catch (error) {
        res.status(500).json({message:'Server error'})
    }
}

