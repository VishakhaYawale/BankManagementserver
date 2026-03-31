import jwt from 'jsonwebtoken'
import User from "../models/User.js"

const protect=async(req,res,next)=>{
    let token

    if(req.headers.authorization && req.headers.authorization.startsWith(`Bearer`)){
        try {
            token=req.headers.authorization.split(' ')[1]

            console.log('Token',token)

            const decoded=jwt.verify(token,process.env.JWT_SECRET)
            console.log('Decoded token:',decoded)

            req.user=await User.findById(decoded.id).select('-password')

            if(!req.user){
                return res.status(401).json({message:'User not found'})
            }

            //console.log('User found:',req.user)

            next()
            
        } catch (error) {
            console.error('JWT verification failed',error)
            return res.status(401).json({message:'Not authorized token failed'})
        }
    }else{
        return res.status(401).json({message:'Not authorized,no token'})
    }

}

export default protect