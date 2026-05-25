import axios from "axios";

// Set config defaults when creating the instance
const baseURL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";
console.log(">>> Axios baseURL:", baseURL);

const instance = axios.create({
    baseURL: baseURL
});

// Alter defaults after instance has been created
// Add a request interceptor
instance.interceptors.request.use(function (config) {
    // Do something before request is sent
    const token = localStorage.getItem("access_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, function (error) {
    // Do something with request error
    return Promise.reject(error);
});

// Add a response interceptor
instance.interceptors.response.use(function (response) {
    // Any status code that lie within the range of 2xx cause this function to trigger
    // Do something with response data
    if (response && response.data) return response.data;
    return response;
}, function (error) {
    // Any status codes that falls outside the range of 2xx cause this function to trigger
    // Do something with response error
    if (error?.response?.data) {
        return error?.response?.data;
    }
    if (error?.response) {
        return {
            EC: error.response.status,
            EM: error.response.statusText || "Request failed"
        };
    }
    return Promise.reject(error);
});

export default instance;