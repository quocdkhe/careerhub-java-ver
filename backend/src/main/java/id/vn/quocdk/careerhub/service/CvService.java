package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.request.SaveCvRequest;
import id.vn.quocdk.careerhub.dto.response.CvResponse;
import java.util.List;
import java.util.UUID;

public interface CvService {
    List<CvResponse> getCvs(UUID userId);

    CvResponse getCvById(UUID userId, UUID cvId);

    CvResponse createCv(UUID userId, SaveCvRequest request);

    CvResponse updateCv(UUID userId, UUID cvId, SaveCvRequest request);

    void deleteCv(UUID userId, UUID cvId);
}
