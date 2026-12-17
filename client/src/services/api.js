import axios from 'axios';

const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:5000/api'});
api.interceptors.request.use(config=>{
  const token=sessionStorage.getItem('taskpilot_token');
  if(token) config.headers.Authorization=`Bearer ${token}`;
  return config;
});
api.interceptors.response.use(r=>r,error=>{
  if(error.response?.status===401){
    const requestToken=error.config?.headers?.Authorization||error.config?.headers?.authorization;
    const currentToken=sessionStorage.getItem('taskpilot_token');
    if(requestToken&&requestToken===`Bearer ${currentToken}`){
      sessionStorage.removeItem('taskpilot_token');
      sessionStorage.removeItem('taskpilot_user');
      window.dispatchEvent(new Event('taskpilot:session-expired'));
    }
  }
  return Promise.reject(error);
});
export default api;
