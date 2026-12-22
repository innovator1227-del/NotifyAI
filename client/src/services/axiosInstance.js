import axios from "axios";

const axiosInstance = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, ""),
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("notifyai_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.dispatchEvent(new Event("notifyai:unauthorized"));
    }

    return Promise.reject(error);
  },
);

export const customInstance = (config) => {
  return axiosInstance(config).then((response) => response.data);
};

export default axiosInstance;
