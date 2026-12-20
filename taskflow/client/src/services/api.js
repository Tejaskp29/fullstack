import axios from 'axios';
const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:5000/api',withCredentials:true});
let csrfToken=null;
let csrfRequest=null;
const getCsrfToken=()=>{if(!csrfRequest)csrfRequest=api.get('/auth/csrf').then(response=>{csrfToken=response.headers['x-csrf-token'];return csrfToken;}).finally(()=>{csrfRequest=null;});return csrfRequest;};
api.interceptors.request.use(async config=>{if(['post','put','patch','delete'].includes(config.method?.toLowerCase())){if(!csrfToken)await getCsrfToken();config.headers['X-CSRF-Token']=csrfToken;}return config;});
api.interceptors.response.use(response=>{if(response.config.url?.endsWith('/auth/logout'))csrfToken=null;return response;},e=>{const message=e.response?.data?.message||e.message||'Something went wrong';return Promise.reject(new Error(message));});
export default api;
