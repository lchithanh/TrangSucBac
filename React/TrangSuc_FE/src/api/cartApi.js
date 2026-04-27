import axiosClient from "../utils/axiosClient";

const unwrap = (res) => res.data.data;

export const getCart = async (userId) => unwrap(await axiosClient.get(`/cart/${userId}`));
export const addCartItem = async (userId, payload) => unwrap(await axiosClient.post(`/cart/${userId}/add`, payload));
export const updateCartItem = async (itemId, payload) => unwrap(await axiosClient.put(`/cart/item/${itemId}`, payload));
export const removeCartItem = async (itemId) => unwrap(await axiosClient.delete(`/cart/item/${itemId}`));
