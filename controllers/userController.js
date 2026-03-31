import User from '../models/User.js'
import bcrypt from 'bcrypt'
import Notification from '../models/Notification.js'

export const getUserBalance=async(req,res)=>{
    const userId=req.user._id

    try {
        const user=await User.findById(userId)

        if(!user){
            return res.status(404).json({message:'User not found'})
        }

        res.json({balance:user.balance})
    } catch (error) {
        res.status(500).json({message:error.message})
    }
}

export const getNotification=async(req,res)=>{
    const userId=req.user._id

    try {
        const user=await User.findById(userId)

        if(!user.notificationsEnabled){
            return res.status(200).json({
                message:'Notification are disabled',
                notificationsEnabled:false
            })
        }
         const notifications=await Notification.find({user:userId}).sort({date:-1})

         return res.status(200).json({
            notifications,
            notificationsEnabled:true
         })
    } catch (error) {
        console.error('Error fetching notification:',error)
        res.status(500).json({message:'Server error'})
    }

}

export const toggleNotifications=async(req,res)=>{
    const userId=req.user._id

    try {
        const user=await User.findById(userId)

        user.notificationsEnabled=!user.notificationsEnabled

        await user.save()

        res.status(200).json({message:`Notification have been ${user.notificationsEnabled ? 'enabled':'disabled'}`,
            notificationsEnabled:user.notificationsEnabled,
    })
    } catch (error) {
        console.error('Error toggling notification:',error)
        res.status(500).json({message:'Server error'})
    }

}

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  const userId = req.user._id;

  try {
    const user = await User.findById(userId);

    
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'New passwords do not match' });
    }

    
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedNewPassword;

    await user.save();
    res.status(200).json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const changeTransactionPin = async (req, res) => {
  const { currentPin, newPin, confirmNewPin } = req.body;
  const userId = req.user._id;

  try {
    const user = await User.findById(userId);

   
    const isMatch = await bcrypt.compare(currentPin, user.transactionPin);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current pin is incorrect' });
    }

    
    if (newPin !== confirmNewPin) {
      return res.status(400).json({ message: 'New pins do not match' });
    }

    
    const hashedNewPin = await bcrypt.hash(newPin, 10);
    user.transactionPin = hashedNewPin;

    await user.save();
    res.status(200).json({ message: 'Transaction pin changed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const logout = async (req, res) => {
  
  req.user = null;
  res.json({ message: 'Logged out successfully' });
};



export const getAllUsers = async (req, res) => {
  try {
    const currentUserId = req.user.id; // Assuming `req.user.id` is set by authentication middleware
    const users = await User.find({ _id: { $ne: currentUserId } }, 'name _id'); // Exclude current user
    res.status(200).json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
};