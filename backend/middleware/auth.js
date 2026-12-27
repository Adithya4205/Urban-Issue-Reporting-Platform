const jwt=require('jsonwebtoken');
const User=require('../models/User');
module.exports=role=>async(req,res,next)=>{
  const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  if(!token)return res.sendStatus(401);
  try{
    const decoded=jwt.verify(token,process.env.JWT_SECRET,{algorithms:['HS256']});
    const user=await User.findById(decoded.userId);
    if(!user||user.role!==role)return res.sendStatus(403);
    req.user=user;
    return next();
  }catch{return res.sendStatus(401)}
};
