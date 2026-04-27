import axiosClient from "../utils/axiosClient";

const unwrap = (res) => res.data.data;

export const getCategories = async () => unwrap(await axiosClient.get("/categories"));
export const createCategory = async (payload) => unwrap(await axiosClient.post("/categories", payload));
export const updateCategory = async (id, payload) => unwrap(await axiosClient.put(`/categories/${id}`, payload));
export const deleteCategory = async (id) => unwrap(await axiosClient.delete(`/categories/${id}`));
