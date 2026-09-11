import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import api from "./api";

import { ResponseEntity } from "@/types/base";
import { RegisterHrCompanyRequest } from "@/types/company";

type ApiError = AxiosError<ResponseEntity<string>>;

export const hrRegisterApi = {
  async register(payload: RegisterHrCompanyRequest): Promise<ResponseEntity<string>> {
    const res = await api.post<ResponseEntity<string>>("/companies/register", payload);
    return res.data;
  },

  async uploadErcFile(file: File): Promise<ResponseEntity<string>> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post<ResponseEntity<string>>("/companies/upload-erc", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
};

export function useRegisterHrCompanyMutation() {
  return useMutation<ResponseEntity<string>, ApiError, RegisterHrCompanyRequest>({
    mutationFn: hrRegisterApi.register,
  });
}

export function useUploadErcFileMutation() {
  return useMutation<ResponseEntity<string>, ApiError, File>({
    mutationFn: hrRegisterApi.uploadErcFile,
  });
}
