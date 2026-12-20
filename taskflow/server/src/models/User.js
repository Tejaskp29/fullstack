import mongoose from 'mongoose';
import {isValidEmail} from '../utils/validation.js';
const userSchema=new mongoose.Schema({name:{type:String,required:true,trim:true,maxlength:80},email:{type:String,required:true,unique:true,lowercase:true,trim:true,validate:{validator:isValidEmail,message:'A valid email address is required'}},password:{type:String,required:true,select:false},avatar:{type:String,default:''}},{timestamps:true});
export default mongoose.model('User',userSchema);
