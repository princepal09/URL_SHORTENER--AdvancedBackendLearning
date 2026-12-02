import { api } from "@/lib/axios";
import type {
  PaymentOrder,
  PaymentVerification,
  ProPlan,
} from "./payment.types";

export async function getProPlan(signal?: AbortSignal) {
  const response = await api.get<{ data: ProPlan }>("/payment/plan", {
    signal,
  });
  return response.data.data;
}

export async function createProOrder() {
  const response = await api.post<{ data: PaymentOrder }>(
    "/payment/create-order",
  );
  return response.data.data;
}

export async function verifyProPayment(data: PaymentVerification) {
  const response = await api.post<{ data: { isPro: boolean } }>(
    "/payment/verify",
    data,
  );
  return response.data.data;
}
