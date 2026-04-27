import axiosClient from "../utils/axiosClient";

// Controller trả về Page<OrderResponse> trực tiếp, KHÔNG wrap { data: ... }
// nên res.data chính là Page object: { content, totalPages, ... }
const unwrap = (res) => res.data;

// ================= ORDERS =================
export const getAllOrders = async (params = {}) => {
  // Xóa các param rỗng ("", null, undefined) trước khi gửi
  // tránh BE nhận status="" rồi báo 400
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== "")
  );
  const res = await axiosClient.get("/orders", { params: cleanParams });
  return unwrap(res);
};

export const createOrder = async (userId, payload) => {
  const res = await axiosClient.post(`/orders/${userId}`, payload);
  return unwrap(res);
};

export const getOrdersByUser = async (userId) => {
  const res = await axiosClient.get(`/orders/user/${userId}`);
  return unwrap(res);
};

export const updateOrderStatus = async (id, status) => {
  const res = await axiosClient.put(`/orders/${id}/status`, null, {
    params: { status },
  });
  return unwrap(res);
};