import mongoose from 'mongoose';
const schema=new mongoose.Schema({name:{type:String,required:true,trim:true,maxlength:100},description:{type:String,default:'',maxlength:1000},status:{type:String,enum:['active','on-hold','completed'],default:'active'},deadline:{type:Date,default:null},user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true}},{timestamps:true});
export default mongoose.model('Project',schema);
