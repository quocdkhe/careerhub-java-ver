package id.vn.quocdk.careerhub.service;

import org.springframework.web.multipart.MultipartFile;

/**
 * Equivalent to IFileService.cs in the old .NET backend (upload only — multi-upload and
 * delete are not exercised by any ported endpoint yet).
 */
public interface FileService {

    String uploadFile(MultipartFile file);
}
