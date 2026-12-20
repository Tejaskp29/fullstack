import mongoose from 'mongoose';
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},title:{type:String,required:true},message:{type:String,required:true},type:{type:String,enum:['deadline','overdue','system'],default:'system'},isRead:{type:Boolean,default:false},task:{type:mongoose.Schema.Types.ObjectId,ref:'Task',default:null}},{timestamps:true});
export default mongoose.model('Notification',schema);
