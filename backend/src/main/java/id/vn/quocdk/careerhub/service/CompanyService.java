package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.response.CompanyCardResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyDetailsResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import java.util.List;

public interface CompanyService {
    List<CompanyCardResponse> getTopCompanies(int limit);

    PageResponse<CompanyCardResponse> getCompanies(String search, int page, int pageSize);

    CompanyDetailsResponse getCompanyBySlug(String slug);
}
