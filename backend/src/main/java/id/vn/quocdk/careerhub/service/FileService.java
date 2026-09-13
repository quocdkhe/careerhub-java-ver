package id.vn.quocdk.careerhub.service;

import java.util.List;
import org.springframework.web.multipart.MultipartFile;

/**
 * Equivalent to IFileService.cs in the old .NET backend.
 */
public interface FileService {

    String uploadFile(MultipartFile file);

    /**
     * Uploads every file, skipping (and logging a warning for) any individual failure
     * rather than failing the whole batch — matches UploadMultipleFilesAsync in the old
     * .NET backend.
     */
    List<String> uploadMultipleFiles(List<MultipartFile> files);

    void deleteFile(String fileUrl);
}
