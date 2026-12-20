import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import {asyncHandler} from '../utils/asyncHandler.js';
import {isValidEmail, isValidPassword, MAX_PASSWORD_BYTES} from '../utils/validation.js';
import {csrfCookieOptions} from '../middleware/csrf.js';
const cookieOptions=()=>({httpOnly:true,secure:process.env.COOKIE_SECURE==='true'||process.env.NODE_ENV==='production',sameSite:process.env.NODE_ENV==='production'?'none':'lax',maxAge:7*24*60*60*1000,path:'/'});
const publicUser=u=>({_id:u._id,name:u.name,email:u.email,avatar:u.avatar});
function issue(res,user){const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'});res.cookie('taskflow_token',token,cookieOptions());}
export const register=asyncHandler(async(req,res)=>{const {name,email,password}=req.body||{};if(typeof name!=='string'||!name.trim()||typeof email!=='string'||!password)return res.status(400).json({message:'Name, email and password are required'});const normalized=email.trim().toLowerCase();if(!isValidEmail(normalized))return res.status(400).json({message:'A valid email address is required'});if(!isValidPassword(password))return res.status(400).json({message:`Password must be at least 8 characters and no more than ${MAX_PASSWORD_BYTES} UTF-8 bytes`});if(await User.exists({email:normalized}))return res.status(409).json({message:'Email is already registered'});const user=await User.create({name:name.trim(),email:normalized,password:await bcrypt.hash(password,12)});issue(res,user);res.status(201).json({user:publicUser(user)});});
export const login=asyncHandler(async(req,res)=>{const {email,password}=req.body||{};if(typeof password!=='string'||Buffer.byteLength(password,'utf8')>MAX_PASSWORD_BYTES)return res.status(400).json({message:`Password must be no more than ${MAX_PASSWORD_BYTES} UTF-8 bytes`});const user=await User.findOne({email:String(email||'').toLowerCase().trim()}).select('+password');if(!user||!await bcrypt.compare(password||'',user.password))return res.status(401).json({message:'Invalid email or password'});issue(res,user);res.json({user:publicUser(user)});});
export const logout=asyncHandler(async(req,res)=>{res.clearCookie('taskflow_token',{...cookieOptions(),maxAge:undefined});res.clearCookie('taskflow_csrf',{...csrfCookieOptions(),maxAge:undefined});res.json({message:'Logged out'});});
export const me=asyncHandler(async(req,res)=>res.json({user:publicUser(req.user)}));
