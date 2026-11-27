package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.CategoryResponse;
import id.vn.quocdk.careerhub.dto.response.ExperienceLevelResponse;
import id.vn.quocdk.careerhub.service.HrJobService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Tag(name = "Taxonomy", description = "Public job categories and experience levels")
public class TaxonomyController {

    private final HrJobService hrJobService;

    public TaxonomyController(HrJobService hrJobService) {
        this.hrJobService = hrJobService;
    }

    @GetMapping("/api/v1/categories")
    @Operation(summary = "Get all job categories with subcategories (raw array, matching .NET)")
    public ResponseEntity<List<CategoryResponse>> getCategories() {
        return ResponseEntity.ok(hrJobService.getCategories());
    }

    @GetMapping("/api/v1/experienceLevels")
    @Operation(summary = "Get all experience levels")
    public ResponseEntity<ApiResponse<List<ExperienceLevelResponse>>> getExperienceLevels() {
        return ResponseEntity.ok(ApiResponse.success(hrJobService.getExperienceLevels()));
    }
}
