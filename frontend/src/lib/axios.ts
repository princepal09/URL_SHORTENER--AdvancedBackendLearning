import axios from "axios";

export const api = axios.create({
  // Next.js forwards this path to Express in both development and production.
  baseURL: "/api/v1",
  timeout: 15000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});
