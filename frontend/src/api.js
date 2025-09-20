import axios from 'axios'

export const api = axios.create({
    baseURL: "http://localhost:3333"
})

api.interceptors.request.use((config) => {
  const user = JSON.parse(sessionStorage.getItem("currentUser"));
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});