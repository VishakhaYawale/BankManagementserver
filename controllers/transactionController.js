import Transaction from "../models/Transaction.js";
import bcrypt from 'bcrypt'
import User from "../models/User.js";
import Notification from "../models/Notification.js";

export const createTransaction=async(req,res)=>{
    const{type,amount,recipient,transactionPin}=req.body

    const userId=req.user._id

    try {
        const user=await User.findById(userId)

        if(!user) return res.status(404).json({message:'User not found'})

        const isPinValid=await bcrypt.compare(transactionPin,user.transactionPin)

        if(!isPinValid) return res.status(400).json({message:'Invalid transaction pin'})

        const transactionAmount=Number(amount)
        if(isNaN(transactionAmount) || transactionAmount <= 0){
            return res.status(400).json({message:'Invalid amount'})
        }

        if(type==='deposit'){
            user.balance+=transactionAmount

            const depositTransaction=await new Transaction({
                user:userId,
                sender:userId,
                type:'deposit',
                amount:transactionAmount,
                status:'success'
            }).save()

            await Notification.create({
                user:req.user._id,
                message:`You have deposited ₹${transactionAmount}.`,
                date:new Date()
            })

            await user.save()
            return res.status(201).json(depositTransaction)
        }

        if(type=='send'){
            if(!recipient) return res.status(400).json({message:'Recipient is required for sending money'})

            if(user.balance < transactionAmount) return res.status(400).json({message:'Insufficent balance'})

            const recipientUser=await User.findById(recipient)
            if(!recipientUser) return res.status(404).json({message:'Recipient not found'})

            const transaction=await new Transaction({
                user:userId,
                type:'send',
                amount:transactionAmount,
                sender:userId,
                recipient,
                status:'pending'
            }).save()

            try {
                user.balance-=transactionAmount
                recipientUser.balance+=transactionAmount

                await user.save()
                await recipientUser.save()

                transaction.status='success'
                await transaction.save()

                await new Notification({
                    user:userId,
                    message:`You have send ₹${transactionAmount} to ${recipientUser.name}.Status:success.`,
                }).save()

                await new Notification({
                    user:recipient,
                    message:`${user.name} has sent you ₹${transactionAmount}.Status:success.`,
                }).save()

                return res.status(201).json({message:'Transaction Successful',transaction})

            } catch (error) {
               console.error('Transaction error:',error)
               
               user.balance -=transactionAmount
               recipientUser.balance +=transactionAmount

               await user.save()
               await recipientUser.save()

               transaction.status='failed'
               transaction.errorMessage='Transaction failed during processing'
               await transaction.save()

               await new Notification({
                user:userId,
                message:`Your transaction of ₹${transactionAmount} to ${recipientUser.name} has failed. Status:failed.`,

               }).save()

               return res.status(500).json({message:'Transaction failed',transaction})

            }
        }
    } catch (error) {
        console.error('Transaction Error:',error)
        res.status(500).json({message:'Server error'})
    }
}

export const getTransactions=async(req,res)=>{
    const userId=req.user._id

    try {
        const sentTransactions=await Transaction.find({sender:userId})
                                                .populate('sender','name')
                                                .populate('recipient','name')
                                                .sort({date:-1})

        const receivedTrasaction=await Transaction.find({recipient:userId})
                                                  .populate('sender','name')
                                                  .populate('recipient','name')
                                                  .sort({date:-1})

        const depositTransaction=await Transaction.find({
            user:userId,
            type:'deposit'
        })
    

        const allTransactions=[...sentTransactions,...receivedTrasaction,...depositTransaction]

        res.json(allTransactions)
    } catch (error) {
        res.status(500).json({message:error.message})
    }
}

export const getTransactionDetails=async(req,res)=>{
    const{transactionId}=req.params

    try {
        const transaction=await Transaction.findById(transactionId)
                                           .populate('sender','name email')
                                           .populate('recipient','name email')
                                           .sort({date:-1})

        if(!transaction){
            return res.status(404).json({message:'Transaction not found'})
        }

        const transactionDetails={
            _id:transaction._id,
            type:transaction.type,
            amount:transaction.amount,
            date:transaction.date,
            sender:{
                _id: transaction.sender ? transaction.sender._id:null,
                username:transaction.sender ? transaction.sender.name : 'Unknown',
                email:transaction.sender? transaction.sender.email:'Unknown',
            },
            recipient:{
                _id:transaction.recipient ? transaction.recipient._id:null,
                username:transaction.recipient?transaction.recipient.name:'Anonymous',
                email:transaction.recipient?transaction.recipient.email:'Anonymous'
            },
            message:transaction.message || 'No message provided',
            transactionPin:transaction.transactionPin || 'No PIN available',
        }

        return res.status(200).json(transactionDetails)
    } catch (error) {
        console.error('Error fetching transaction details:',error)
        return res.status(500).json({message:'Server error'})
    }
}