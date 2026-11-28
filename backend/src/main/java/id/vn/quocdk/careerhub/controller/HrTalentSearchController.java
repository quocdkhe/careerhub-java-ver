package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.request.UpdateTalentNoteRequest;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.ConversationSummaryResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.SavedTalentCardResponse;
import id.vn.quocdk.careerhub.dto.response.SavedTalentResponse;
import id.vn.quocdk.careerhub.dto.response.SavedTalentToggleResultResponse;
import id.vn.quocdk.careerhub.dto.response.TalentCardResponse;
import id.vn.quocdk.careerhub.dto.response.TalentDetailResponse;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.ChatService;
import id.vn.quocdk.careerhub.service.HrTalentSearchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/hr/talent-search")
@SecurityRequirement(name = "cookieAuth")
@Tag(name = "HR Talent Search", description = "HR/Admin: search public resumes, save talents, manage notes")
public class HrTalentSearchController {

    private final HrTalentSearchService talentSearchService;
    private final ChatService chatService;

    public HrTalentSearchController(HrTalentSearchService talentSearchService, ChatService chatService) {
        this.talentSearchService = talentSearchService;
        this.chatService = chatService;
    }

    @GetMapping
    @Operation(summary = "Search public resumes with filters and pagination")
    public ResponseEntity<ApiResponse<PageResponse<TalentCardResponse>>> search(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(name = "skills", required = false) List<String> skills,
            @RequestParam(name = "degrees", required = false) List<String> degrees,
            @RequestParam(name = "cities", required = false) List<String> cities,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "pageSize", defaultValue = "20") int pageSize,
            @RequestParam(name = "minYears", required = false) Double minYears,
            @RequestParam(name = "maxYears", required = false) Double maxYears) {
        return ResponseEntity.ok(ApiResponse.success(talentSearchService.search(
                principal.id(), page, pageSize, minYears, maxYears, skills, degrees, cities)));
    }

    @GetMapping("/saved")
    @Operation(summary = "List saved talents for the authenticated HR")
    public ResponseEntity<ApiResponse<PageResponse<SavedTalentCardResponse>>> getSaved(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "pageSize", defaultValue = "20") int pageSize) {
        return ResponseEntity.ok(ApiResponse.success(
                talentSearchService.getSaved(principal.id(), page, pageSize)));
    }

    @GetMapping("/{resumeId}")
    @Operation(summary = "Get public resume detail")
    public ResponseEntity<ApiResponse<TalentDetailResponse>> getDetail(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("resumeId") UUID resumeId) {
        return ResponseEntity.ok(ApiResponse.success(
                talentSearchService.getDetail(principal.id(), resumeId)));
    }

    @PostMapping("/{resumeId}/save")
    @Operation(summary = "Toggle save/unsave a candidate resume")
    public ResponseEntity<ApiResponse<SavedTalentToggleResultResponse>> toggleSave(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("resumeId") UUID resumeId) {
        SavedTalentToggleResultResponse result = talentSearchService.toggleSave(principal.id(), resumeId);
        String msg = result.isSaved() ? "Đã lưu ứng viên" : "Đã bỏ lưu ứng viên";
        return ResponseEntity.ok(new ApiResponse<>(true, 200, msg, null, result));
    }

    @PutMapping("/{resumeId}/note")
    @Operation(summary = "Update private HR note for a candidate resume (auto-saves if not saved)")
    public ResponseEntity<ApiResponse<SavedTalentResponse>> updateNote(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("resumeId") UUID resumeId,
            @RequestBody UpdateTalentNoteRequest request) {
        SavedTalentResponse result = talentSearchService.updateNote(
                principal.id(), resumeId, request != null ? request.getNote() : null);
        return ResponseEntity.ok(new ApiResponse<>(true, 200, "Đã lưu ghi chú", null, result));
    }

    @PostMapping("/{resumeId}/conversation")
    @Operation(summary = "Start or get conversation with a public resume candidate")
    public ResponseEntity<ApiResponse<ConversationSummaryResponse>> startConversation(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("resumeId") UUID resumeId) {
        return ResponseEntity.ok(ApiResponse.success(
                chatService.startConversationWithTalent(principal.id(), resumeId)));
    }
}
