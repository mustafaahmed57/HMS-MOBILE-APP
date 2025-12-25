import api from "./api";

export const loginApi = async (email: string, password: string) => {
  const res = await api.post("/Users/login", {
    email,
    password,
  });
  return res.data;
};
