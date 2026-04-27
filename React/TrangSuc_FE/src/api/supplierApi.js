import axiosClient from "../utils/axiosClient";

const unwrap = (res) => res.data.data;

export const getSuppliers = async () => unwrap(await axiosClient.get("/suppliers"));
export const createSupplier = async (payload) => unwrap(await axiosClient.post("/suppliers", payload));
export const updateSupplier = async (id, payload) => unwrap(await axiosClient.put(`/suppliers/${id}`, payload));
export const deleteSupplier = async (id) => unwrap(await axiosClient.delete(`/suppliers/${id}`));
