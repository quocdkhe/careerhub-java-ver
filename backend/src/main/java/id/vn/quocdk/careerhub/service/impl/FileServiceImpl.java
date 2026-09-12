package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.config.S3Properties;
import id.vn.quocdk.careerhub.service.FileService;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

/**
 * Equivalent to FileService.cs in the old .NET backend (UploadFileAsync only).
 */
@Service
public class FileServiceImpl implements FileService {

    private final S3Client s3Client;
    private final S3Properties properties;

    public FileServiceImpl(S3Client s3Client, S3Properties properties) {
        this.s3Client = s3Client;
        this.properties = properties;
    }

    @Override
    public String uploadFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("No file uploaded.");
        }

        String extension = StringUtils.getFilenameExtension(file.getOriginalFilename());
        String objectKey = UUID.randomUUID() + (extension != null ? "." + extension : "");

        try {
            s3Client.putObject(
                    PutObjectRequest.builder()
                            .bucket(properties.getBucketName())
                            .key(objectKey)
                            .contentType(file.getContentType())
                            .build(),
                    RequestBody.fromInputStream(file.getInputStream(), file.getSize()));
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to read uploaded file", e);
        }

        String publicUrl = properties.getPublicUrl();
        return publicUrl.contains("r2-storage")
                ? publicUrl + "/" + objectKey
                : publicUrl + "/" + properties.getBucketName() + "/" + objectKey;
    }
}
