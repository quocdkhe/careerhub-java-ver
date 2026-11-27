package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.request.RegisterHrCompanyRequest;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyCardResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyDetailsResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.service.CompanyService;
import id.vn.quocdk.careerhub.service.FileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/companies")
@Tag(name = "Companies", description = "Public company listing, registration, ERC upload and detail endpoints")
public class CompanyController {

    private final CompanyService companyService;
    private final FileService fileService;

    public CompanyController(CompanyService companyService, FileService fileService) {
        this.companyService = companyService;
        this.fileService = fileService;
    }

    @PostMapping("/register")
    @Operation(summary = "Register a new HR user and pending company")
    public ResponseEntity<ApiResponse<Object>> registerHrCompany(
            @Valid @RequestBody RegisterHrCompanyRequest request) {
        companyService.registerHrCompany(request);
        return ResponseEntity.ok(ApiResponse.message(
                "Gửi thông tin đăng ký thành công. Vui lòng chờ xét duyệt từ Admin"));
    }

    @PostMapping(value = "/upload-erc", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload ERC registration document")
    public ResponseEntity<ApiResponse<String>> uploadErcFile(@RequestPart("file") MultipartFile file) {
        return ResponseEntity.ok(ApiResponse.success(fileService.uploadFile(file)));
    }

    @GetMapping("/top")
    @Operation(summary = "Get top companies ordered by open job vacancies")
    public ResponseEntity<ApiResponse<List<CompanyCardResponse>>> getTopCompanies(
            @RequestParam(name = "limit", defaultValue = "10") int limit) {
        return ResponseEntity.ok(ApiResponse.success(companyService.getTopCompanies(limit)));
    }

    @GetMapping
    @Operation(summary = "List approved companies with optional search and pagination")
    public ResponseEntity<ApiResponse<PageResponse<CompanyCardResponse>>> getCompanies(
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "pageSize", defaultValue = "9") int pageSize) {
        return ResponseEntity.ok(ApiResponse.success(companyService.getCompanies(search, page, pageSize)));
    }

    @GetMapping("/{slug}")
    @Operation(summary = "Get company details by slug")
    public ResponseEntity<ApiResponse<CompanyDetailsResponse>> getCompanyBySlug(@PathVariable("slug") String slug) {
        return ResponseEntity.ok(ApiResponse.success(companyService.getCompanyBySlug(slug)));
    }
}
