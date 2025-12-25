import axios from "axios";

const api = axios.create({
  baseURL: "http://192.168.100.155:5186/api",
  timeout: 10000,
});

export default api;
