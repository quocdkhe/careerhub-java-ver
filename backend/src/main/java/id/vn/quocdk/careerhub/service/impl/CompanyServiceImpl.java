package id.vn.quocdk.careerhub.service.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.dto.response.CompanyBranchResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyCardResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyDetailsResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.entity.Company;
import id.vn.quocdk.careerhub.entity.CompanyBranch;
import id.vn.quocdk.careerhub.repository.CompanyBranchRepository;
import id.vn.quocdk.careerhub.repository.CompanyRepository;
import id.vn.quocdk.careerhub.service.CompanyService;
import jakarta.persistence.EntityManager;
import java.time.Instant;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CompanyServiceImpl implements CompanyService {

    private final CompanyRepository companyRepository;
    private final CompanyBranchRepository companyBranchRepository;
    private final EntityManager entityManager;
    private final ObjectMapper objectMapper;

    public CompanyServiceImpl(
            CompanyRepository companyRepository,
            CompanyBranchRepository companyBranchRepository,
            EntityManager entityManager,
            ObjectMapper objectMapper) {
        this.companyRepository = companyRepository;
        this.companyBranchRepository = companyBranchRepository;
        this.entityManager = entityManager;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompanyCardResponse> getTopCompanies(int limit) {
        if (limit < 1) {
            throw new IllegalArgumentException("Limit must be greater than 0");
        }
        Instant now = Instant.now();
        List<Object[]> rows = companyRepository.findTopCompanies(now, PageRequest.of(0, limit));
        return rows.stream()
                .map(row -> CompanyCardResponse.from((Company) row[0], ((Long) row[1]).intValue()))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<CompanyCardResponse> getCompanies(String search, int page, int pageSize) {
        if (page < 1) {
            throw new IllegalArgumentException("Page must be greater than 0");
        }
        if (pageSize < 1) {
            throw new IllegalArgumentException("Page size must be greater than 0");
        }

        String trimmedSearch = (search == null || search.isBlank()) ? null : search.trim();
        Page<Company> result = companyRepository.findApprovedCompanies(trimmedSearch, PageRequest.of(page - 1, pageSize));
        List<Company> companies = result.getContent();

        Map<UUID, Integer> openCounts = countOpenJobsByCompany(companies);
        List<CompanyCardResponse> items = companies.stream()
                .map(c -> CompanyCardResponse.from(c, openCounts.getOrDefault(c.getId(), 0)))
                .toList();

        return new PageResponse<>(items, page, pageSize, result.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyDetailsResponse getCompanyBySlug(String slug) {
        if (slug == null || slug.isBlank()) {
            throw new IllegalArgumentException("Slug is required");
        }
        Company company = companyRepository.findBySlugAndStatusTrue(slug)
                .orElseThrow(() -> new NoSuchElementException("Company not found"));

        List<CompanyBranch> branches = companyBranchRepository.findByCompanyIdOrderByNameAsc(company.getId());
        return CompanyDetailsResponse.builder()
                .id(company.getId())
                .name(company.getName())
                .websiteUrl(company.getWebsiteUrl())
                .country(company.getCountry())
                .companyType(company.getCompanyType())
                .logoUrl(company.getLogoUrl())
                .coverPhotoUrl(company.getCoverPhotoUrl())
                .overview(company.getOverview())
                .benefits(company.getBenefits())
                .teamPhotoUrls(parseTeamPhotoUrls(company.getTeamPhotoUrls()))
                .teamSize(company.getTeamSize())
                .slug(company.getSlug())
                .companyBranches(branches.stream().map(CompanyBranchResponse::from).toList())
                .build();
    }

    private Map<UUID, Integer> countOpenJobsByCompany(List<Company> companies) {
        if (companies.isEmpty()) {
            return Collections.emptyMap();
        }
        List<UUID> ids = companies.stream().map(Company::getId).toList();
        List<Object[]> rows = entityManager.createQuery(
                        """
                        SELECT j.company.id, COUNT(j.id)
                        FROM Job j
                        WHERE j.company.id IN :ids
                          AND (j.expiredAt IS NULL OR j.expiredAt > :now)
                        GROUP BY j.company.id
                        """,
                        Object[].class)
                .setParameter("ids", ids)
                .setParameter("now", Instant.now())
                .getResultList();

        Map<UUID, Integer> counts = new HashMap<>();
        for (Object[] row : rows) {
            counts.put((UUID) row[0], ((Long) row[1]).intValue());
        }
        return counts;
    }

    private List<String> parseTeamPhotoUrls(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            List<String> urls = objectMapper.readValue(json, new TypeReference<>() {});
            return urls.stream().filter(s -> s != null && !s.isEmpty()).toList();
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }
}
