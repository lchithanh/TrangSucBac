import axiosClient from "../utils/axiosClient";

const unwrap = (res) => res.data.data;

export const getUsers = async () => unwrap(await axiosClient.get("/users"));
export const deleteUser = async (id) => unwrap(await axiosClient.delete(`/users/${id}`));
