import 'dotenv/config';
import app from './app.js';
import {connectDB} from './config/db.js';
import {validateEnvironment} from './config/env.js';

const port=process.env.PORT||5000;
try {
  validateEnvironment();
  await connectDB();
  app.listen(port,()=>console.log(`TaskFlow API listening on ${port}`));
} catch(e) {
  console.error('Startup failed:',e.message);
  process.exit(1);
}
