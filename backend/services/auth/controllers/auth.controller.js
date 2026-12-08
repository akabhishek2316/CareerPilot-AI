import {app} from "../configs/firebase.js";
import {getAuth} from "firebase-admin/auth";
import crypto from 'crypto'
import User from "../models/user.model.js"

export const GoogleAuth = async (req,res) => {

    try {

        const {token} = req.body;
        const decoded = getAuth(app).verifyIdToken(token);
    
        let user = await User.findOne({
            firebaseUid: decoded.uid
        })
        
        if(!user) {
            
            user = await User.create({
                firebaseUid: (await decoded).uid,
                name: decoded.name,
                email: (await decoded).email
            })
        }

        const sessionId = crypto.randomUUID()

        res.cookie("session", sessionId, {
            httponly: true,
            secure: false,
            samesite: "strict",
            maxAge: 7*24*60*60*1000
        })

        return res.status(200).json({success: true, user})

        
    } catch (error) {

        return res.status(500).json("google auth error",error)
        
    }
    

 }