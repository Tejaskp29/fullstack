import mongoose from 'mongoose';
const taskSchema=new mongoose.Schema({title:{type:String,required:true,trim:true,maxlength:140},description:{type:String,default:'',maxlength:2000},status:{type:String,enum:['todo','in-progress','completed'],default:'todo'},priority:{type:String,enum:['low','medium','high','urgent'],default:'medium'},dueDate:{type:Date,default:null},tags:{type:[String],default:[]},user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},project:{type:mongoose.Schema.Types.ObjectId,ref:'Project',default:null}},{timestamps:true});
taskSchema.index({user:1,status:1,dueDate:1});
export default mongoose.model('Task',taskSchema);
