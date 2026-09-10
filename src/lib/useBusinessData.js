import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => (await base44.entities.BusinessSettings.filter({}, "created_date", 1))[0] || null,
    staleTime: 60000,
  });
}

export function useHours() {
  return useQuery({
    queryKey: ["hours"],
    queryFn: async () => base44.entities.BusinessHours.filter({}, "sort_order", 10),
    staleTime: 60000,
  });
}

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => base44.entities.Product.filter({}, "sort_order", 50),
    staleTime: 30000,
  });
}

export function useRecipients() {
  return useQuery({
    queryKey: ["recipients"],
    queryFn: async () => base44.entities.NotificationRecipient.filter({}, "sort_order", 20),
  });
}

export function useOrders(limit = 200) {
  return useQuery({
    queryKey: ["orders", limit],
    queryFn: async () => base44.entities.Order.filter({}, "-created_date", limit),
    refetchInterval: 15000,
  });
}