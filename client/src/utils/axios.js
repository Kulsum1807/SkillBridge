import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: 'http://localhost:5000/api',  // our backend URL
    withCredentials: true,                  // sends cookies automatically
});

export default axiosInstance;