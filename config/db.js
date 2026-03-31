import mongoose from "mongoose"

const connectDB=async()=>{
    try {
        await mongoose.connect(process.env.mongoDBURL)
        console.log('Database is connected')
    } catch (error) {
        console.log('Databaese connection failed ')
        console.error(`Error:${error.message}`)
    }
}

export default connectDB