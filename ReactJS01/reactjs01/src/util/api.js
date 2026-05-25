import axios from './axios.customize';

const createUserApi = (name, email, password) => {
    const URL_API = "/v1/api/register";
    const data = {
        name, email, password
    }

    return axios.post(URL_API, data)
}

const loginApi = (email, password) => {
    const URL_API = "/v1/api/login";
    const data = {
        email, password
    }

    return axios.post(URL_API, data)
}

const getUserApi = () => {
    const URL_API = "/v1/api/user";
    return axios.get(URL_API)
}

const sendOTPRegistrationApi = (email) => {
    const URL_API = "/v1/api/send-otp-registration";
    return axios.post(URL_API, { email })
}

const verifyOTPRegistrationApi = (email, otp) => {
    const URL_API = "/v1/api/verify-otp-registration";
    return axios.post(URL_API, { email, otp })
}

const sendOTPPasswordResetApi = (email) => {
    const URL_API = "/v1/api/send-otp-password-reset";
    return axios.post(URL_API, { email })
}

const verifyOTPPasswordResetApi = (email, otp) => {
    const URL_API = "/v1/api/verify-otp-password-reset";
    return axios.post(URL_API, { email, otp })
}

const resetPasswordApi = (email, newPassword) => {
    const URL_API = "/v1/api/reset-password";
    return axios.post(URL_API, { email, newPassword })
}

const getToursByCategoryApi = (category, page = 1, limit = 10) => {
    const URL_API = `/v1/api/tours/category/${category}?page=${page}&limit=${limit}`;
    return axios.get(URL_API)
}

const getTopSellingToursApi = (page = 1, limit = 5) => {
    const URL_API = `/v1/api/tours/top-selling?page=${page}&limit=${limit}`;
    return axios.get(URL_API)
}

const getTopViewedToursApi = (page = 1, limit = 5) => {
    const URL_API = `/v1/api/tours/top-viewed?page=${page}&limit=${limit}`;
    return axios.get(URL_API)
}

export {
    createUserApi, loginApi, getUserApi,
    sendOTPRegistrationApi, verifyOTPRegistrationApi,
    sendOTPPasswordResetApi, verifyOTPPasswordResetApi,
    resetPasswordApi,
    getToursByCategoryApi,
    getTopSellingToursApi,
    getTopViewedToursApi
}