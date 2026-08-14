import { axiosApi } from "../lib/axios.api";

export const TestQuery = async () => {
  const response = await axiosApi.get("/");
  return response.data;
};
