package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.config.S3Properties;
import id.vn.quocdk.careerhub.service.FileService;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

/**
 * Equivalent to FileService.cs in the old .NET backend.
 */
@Service
public class FileServiceImpl implements FileService {

    private static final Logger log = LoggerFactory.getLogger(FileServiceImpl.class);
    private static final int MAX_PARALLEL_UPLOADS = 5;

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

    @Override
    public List<String> uploadMultipleFiles(List<MultipartFile> files) {
        if (files == null || files.isEmpty()) {
            throw new IllegalArgumentException("No files uploaded.");
        }

        ExecutorService executor = Executors.newFixedThreadPool(Math.min(MAX_PARALLEL_UPLOADS, files.size()));
        try {
            List<CompletableFuture<String>> uploads = files.stream()
                    .map(file -> CompletableFuture.supplyAsync(() -> {
                        try {
                            return uploadFile(file);
                        } catch (Exception ex) {
                            log.warn("Failed to upload file {} in multiple file upload.", file.getOriginalFilename(), ex);
                            return null;
                        }
                    }, executor))
                    .toList();

            return uploads.stream()
                    .map(CompletableFuture::join)
                    .filter(url -> url != null)
                    .toList();
        } finally {
            executor.shutdown();
        }
    }

    @Override
    public void deleteFile(String fileUrl) {
        String objectKey = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
        s3Client.deleteObject(DeleteObjectRequest.builder()
                .bucket(properties.getBucketName())
                .key(objectKey)
                .build());
    }
}
