import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import api from "./api";

import { ResponseEntity } from "@/types/base";
import type {
  AdminDashboard,
  AdminDashboardParams,
} from "@/types/admin-dashboard";

type ApiError = AxiosError<ResponseEntity<string>>;

export const adminDashboardApi = {
  async getDashboard(
    params: AdminDashboardParams,
  ): Promise<ResponseEntity<AdminDashboard>> {
    const res = await api.get<ResponseEntity<AdminDashboard>>(
      "/admin/dashboard",
      { params },
    );
    return res.data;
  },
};

// ─── Query Hooks ─────────────────────────────────────────────

export function useAdminDashboardQuery(params: AdminDashboardParams) {
  return useQuery<ResponseEntity<AdminDashboard>, ApiError>({
    queryKey: ["admin", "dashboard", params],
    queryFn: () => adminDashboardApi.getDashboard(params),
    staleTime: 5 * 60 * 1000,
  });
}
