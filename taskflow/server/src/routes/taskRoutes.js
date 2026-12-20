import {Router} from 'express';import {listTasks,getTask,createTask,updateTask,deleteTask} from '../controllers/taskController.js';
const r=Router();r.route('/').get(listTasks).post(createTask);r.route('/:id').get(getTask).put(updateTask).delete(deleteTask);export default r;
