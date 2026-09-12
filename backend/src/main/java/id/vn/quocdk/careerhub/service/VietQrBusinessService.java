package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.response.CompanyTaxCodeInfoResponse;

/**
 * Equivalent to IVietQrBusinessService / VietQrBusinessService.cs (JobHunter.Service.Service)
 * in the old .NET backend.
 */
public interface VietQrBusinessService {

    CompanyTaxCodeInfoResponse getBusinessByTaxCode(String taxCode);
}
