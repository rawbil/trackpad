import axios from "axios";

const NEXT_API_URL =
  (process.env.NEXT_PUBLIC_API_URL as string) || "http://localhost:5000/api";

export const axiosApi = axios.create({
  baseURL: NEXT_API_URL,
  withCredentials: true,
});
