import { useEffect,useState } from 'react';
import api from '../services/api';
import AuthContext from './authContext';

export function AuthProvider({children}){
  const [user,setUser]=useState(()=>JSON.parse(sessionStorage.getItem('taskpilot_user')||'null'));
  const [theme,setTheme]=useState(()=>localStorage.getItem('taskpilot_theme')||'light');
  useEffect(()=>{document.documentElement.classList.toggle('dark',theme==='dark');localStorage.setItem('taskpilot_theme',theme)},[theme]);
  useEffect(()=>{
    const handleExpiredSession=()=>setUser(null);
    window.addEventListener('taskpilot:session-expired',handleExpiredSession);
    return ()=>window.removeEventListener('taskpilot:session-expired',handleExpiredSession);
  },[]);
  const login=async(credentials)=>{
    const {data}=await api.post('/auth/login',credentials);
    sessionStorage.setItem('taskpilot_token',data.data.token);
    sessionStorage.setItem('taskpilot_user',JSON.stringify(data.data.user));
    setUser(data.data.user);
  };
  const register=async(payload)=>{
    const {data}=await api.post('/auth/register',payload);
    sessionStorage.setItem('taskpilot_token',data.data.token);
    sessionStorage.setItem('taskpilot_user',JSON.stringify(data.data.user));
    setUser(data.data.user);
  };
  const logout=()=>{sessionStorage.clear();setUser(null)};
  return <AuthContext.Provider value={{user,setUser,login,register,logout,theme,setTheme}}>{children}</AuthContext.Provider>;
}
