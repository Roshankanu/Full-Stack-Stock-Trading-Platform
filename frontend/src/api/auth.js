import axios from "axios";
import API_URL from "../config";

// LOGIN API
export const loginUser = (data) => {
  return axios.post(`${API_URL}/login`, data, {
    withCredentials: true,
  });
};