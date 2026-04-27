import axios from "axios";

const axiosClient = axios.create({
  baseURL: "http://localhost:8080/api",
});

// ===== REQUEST: đính token vào mọi request =====
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Để browser tự set Content-Type boundary cho FormData
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
    delete config.headers["content-type"];
  }

  return config;
});

// ===== RESPONSE: xử lý lỗi toàn cục =====
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if (status === 401 && !isLoggingOut) {
      isLoggingOut = true;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      alert("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại");
      window.location.href = "/login";
      setTimeout(() => { isLoggingOut = false; }, 2000); // ← thêm dòng này
    }

    if (status === 403) {
      // Có token nhưng không đủ quyền
      console.warn("[axiosClient] 403 Forbidden:", error.config?.url);
      // Không redirect — để component tự xử lý
    }

    return Promise.reject(error);
  }
);

export default axiosClient;