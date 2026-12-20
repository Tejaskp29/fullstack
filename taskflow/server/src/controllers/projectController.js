import Project from '../models/Project.js';
import Task from '../models/Task.js';
import {asyncHandler} from '../utils/asyncHandler.js';
export const listProjects=asyncHandler(async(req,res)=>{const projects=await Project.find({user:req.user._id}).sort({createdAt:-1});res.json({projects});});
export const createProject=asyncHandler(async(req,res)=>{if(!req.body.name?.trim())return res.status(400).json({message:'Project name is required'});const project=await Project.create({name:req.body.name.trim(),description:req.body.description||'',deadline:req.body.deadline||null,user:req.user._id});res.status(201).json({project});});
export const updateProject=asyncHandler(async(req,res)=>{const project=await Project.findOne({_id:req.params.id,user:req.user._id});if(!project)return res.status(404).json({message:'Project not found'});for(const k of ['name','description','status','deadline'])if(req.body[k]!==undefined)project[k]=req.body[k];await project.save();res.json({project});});
export const deleteProject=asyncHandler(async(req,res)=>{const project=await Project.findOneAndDelete({_id:req.params.id,user:req.user._id});if(!project)return res.status(404).json({message:'Project not found'});await Task.updateMany({user:req.user._id,project:project._id},{$set:{project:null}});res.json({message:'Project deleted; associated tasks were retained'});});
