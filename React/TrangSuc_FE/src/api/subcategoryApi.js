import axiosClient from "../utils/axiosClient";

const unwrap = (res) => res.data.data;

export const getSubcategories = async () => unwrap(await axiosClient.get("/subcategories"));
export const getSubcategoriesByCategory = async (categoryId) => unwrap(await axiosClient.get(`/subcategories/category/${categoryId}`));
export const createSubcategory = async (payload) => unwrap(await axiosClient.post("/subcategories", payload));
export const updateSubcategory = async (id, payload) => unwrap(await axiosClient.put(`/subcategories/${id}`, payload));
export const deleteSubcategory = async (id) => unwrap(await axiosClient.delete(`/subcategories/${id}`));
