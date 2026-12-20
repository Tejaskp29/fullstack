import {Router} from 'express';import {listProjects,createProject,updateProject,deleteProject} from '../controllers/projectController.js';
const r=Router();r.route('/').get(listProjects).post(createProject);r.route('/:id').put(updateProject).delete(deleteProject);export default r;
