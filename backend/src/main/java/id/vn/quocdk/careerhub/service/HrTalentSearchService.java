package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.SavedTalentCardResponse;
import id.vn.quocdk.careerhub.dto.response.SavedTalentResponse;
import id.vn.quocdk.careerhub.dto.response.SavedTalentToggleResultResponse;
import id.vn.quocdk.careerhub.dto.response.TalentCardResponse;
import id.vn.quocdk.careerhub.dto.response.TalentDetailResponse;
import java.util.List;
import java.util.UUID;

public interface HrTalentSearchService {
    PageResponse<TalentCardResponse> search(
            UUID userId,
            int page,
            int pageSize,
            Double minYears,
            Double maxYears,
            List<String> skills,
            List<String> degrees,
            List<String> cities);

    PageResponse<SavedTalentCardResponse> getSaved(UUID userId, int page, int pageSize);

    TalentDetailResponse getDetail(UUID userId, UUID resumeId);

    SavedTalentToggleResultResponse toggleSave(UUID userId, UUID resumeId);

    SavedTalentResponse updateNote(UUID userId, UUID resumeId, String note);
}
