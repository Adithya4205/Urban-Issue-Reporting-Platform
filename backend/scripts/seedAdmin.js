require('dotenv').config();
const mongoose=require('mongoose');
const User=require('../models/User');
(async()=>{
  const email=process.env.ADMIN_EMAIL?.trim().toLowerCase(), password=process.env.ADMIN_PASSWORD;
  if(!email||!password||password.length<12||Buffer.byteLength(password)>72)throw Error('Set ADMIN_EMAIL and a password of 12–72 bytes.');
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/urban_report');
  if(await User.exists({email}))throw Error('Account exists. No changes made.');
  await User.create({name:'Administrator',role:'admin',email,password});
  console.log('Administrator created.');
})().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>mongoose.disconnect());
