import axiosClient from "../utils/axiosClient";

export const loginApi = async (payload) => {
  const res = await axiosClient.post("/auth/login", payload);
  return res.data.data;
};

export const registerApi = async (payload) => {
  const res = await axiosClient.post("/auth/register", payload);
  return res.data.data;
};
