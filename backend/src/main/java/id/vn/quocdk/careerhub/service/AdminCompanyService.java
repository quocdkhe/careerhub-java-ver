package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.request.RegisterHrCompanyRequest;
import id.vn.quocdk.careerhub.dto.response.CompanyRegistrationDetailResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyRegistrationResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyTaxCodeInfoResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import java.util.UUID;

/**
 * Equivalent to IAdminCompanyUseCase / AdminCompanyUseCase.cs in the old .NET backend.
 */
public interface AdminCompanyService {

    PageResponse<CompanyRegistrationResponse> getCompanyRegistrations(int page, int limit, String status);

    CompanyRegistrationDetailResponse getCompanyRegistration(UUID uid);

    void approveCompanyRegistration(UUID uid);

    void createCompany(RegisterHrCompanyRequest request);

    CompanyTaxCodeInfoResponse checkTaxCode(String taxCode);
}
