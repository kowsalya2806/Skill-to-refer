package com.skill2refer.service;

import com.skill2refer.dto.FileDtos;
import com.skill2refer.entity.*;
import com.skill2refer.exception.BadRequestException;
import com.skill2refer.exception.ForbiddenOperationException;
import com.skill2refer.exception.ResourceNotFoundException;
import com.skill2refer.repository.JobApplicationRepository;
import com.skill2refer.repository.StoredFileRepository;
import com.skill2refer.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final long MAX_FILE_BYTES = 10L * 1024L * 1024L; // 10 MB
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
        "pdf", "png", "jpg", "jpeg", "doc", "docx", "webm", "mp4"
    );

    private final Path uploadRoot;
    private final StoredFileRepository storedFileRepository;
    private final UserRepository userRepository;
    private final JobApplicationRepository applicationRepository;

    public FileStorageService(
        @Value("${app.storage.upload-dir:./uploads}") String uploadDir,
        StoredFileRepository storedFileRepository,
        UserRepository userRepository,
        JobApplicationRepository applicationRepository
    ) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.storedFileRepository = storedFileRepository;
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        try {
            Files.createDirectories(this.uploadRoot);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize upload directory: " + this.uploadRoot, ex);
        }
    }

    @Transactional
    public FileDtos.StoredFileDto storeFile(MultipartFile file, FileCategory category, Long ownerUserId) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded file must not be empty.");
        }
        if (file.getSize() > MAX_FILE_BYTES) {
            throw new BadRequestException("File exceeds maximum allowed size of 10 MB.");
        }

        String rawName = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "upload.pdf");
        if (rawName.contains("..")) {
            throw new BadRequestException("Invalid file name containing path traversal sequence.");
        }

        String extension = extractExtension(rawName);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new BadRequestException("Unsupported file type: ." + extension);
        }

        User owner = userRepository.findById(ownerUserId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        String subDir = category.name().toLowerCase();
        String safeFileName = UUID.randomUUID() + "." + extension;
        Path targetDir = uploadRoot.resolve(subDir).normalize();
        if (!targetDir.startsWith(uploadRoot)) {
            throw new BadRequestException("Invalid storage target path.");
        }

        try {
            Files.createDirectories(targetDir);
            Path targetFile = targetDir.resolve(safeFileName).normalize();
            if (!targetFile.startsWith(targetDir)) {
                throw new BadRequestException("Path traversal detected.");
            }
            Files.copy(file.getInputStream(), targetFile, StandardCopyOption.REPLACE_EXISTING);

            StoredFile meta = new StoredFile();
            meta.setOwner(owner);
            meta.setCategory(category);
            meta.setOriginalFileName(rawName);
            meta.setStoredFileName(safeFileName);
            meta.setContentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream");
            meta.setFileSizeBytes(file.getSize());
            meta.setRelativePath(subDir + "/" + safeFileName);
            StoredFile saved = storedFileRepository.save(meta);

            FileDtos.StoredFileDto dto = new FileDtos.StoredFileDto();
            dto.setId(saved.getId());
            dto.setFileName(saved.getOriginalFileName());
            dto.setContentType(saved.getContentType());
            dto.setFileSizeBytes(saved.getFileSizeBytes());
            dto.setCategory(saved.getCategory().name());
            dto.setDownloadUrl("/api/files/" + saved.getId());
            dto.setCreatedAt(saved.getCreatedAt());
            return dto;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded file.", ex);
        }
    }

    @Transactional(readOnly = true)
    public StoredFile getAuthorizedFileMeta(Long fileId, Long requesterId, RoleName requesterRole) {
        StoredFile meta = storedFileRepository.findById(fileId)
            .orElseThrow(() -> new ResourceNotFoundException("File not found."));

        boolean isAdmin = requesterRole == RoleName.ADMIN;
        boolean isOwner = meta.getOwner().getId().equals(requesterId);
        boolean isAuthorizedReferrer = false;

        if (!isAdmin && !isOwner && requesterRole == RoleName.REFERRER) {
            if (meta.getCategory() == FileCategory.CERTIFICATE || meta.getCategory() == FileCategory.RESUME || meta.getCategory() == FileCategory.INTERVIEW_VIDEO) {
                isAuthorizedReferrer = applicationRepository.findByReferrer_IdOrderByAppliedAtDesc(requesterId)
                    .stream()
                    .anyMatch(app -> app.getCandidate().getId().equals(meta.getOwner().getId()));
            }
        }

        if (!isAdmin && !isOwner && !isAuthorizedReferrer) {
            throw new ForbiddenOperationException("You do not have permission to access this private document.");
        }
        return meta;
    }

    public Resource loadAsResource(StoredFile meta) {
        try {
            Path filePath = uploadRoot.resolve(meta.getRelativePath()).normalize();
            if (!filePath.startsWith(uploadRoot)) {
                throw new ForbiddenOperationException("Invalid file path.");
            }
            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("Stored file could not be read on disk.");
            }
            return resource;
        } catch (MalformedURLException ex) {
            throw new ResourceNotFoundException("Stored file path invalid.");
        }
    }

    private String extractExtension(String filename) {
        int dot = filename.lastIndexOf('.');
        if (dot < 0 || dot == filename.length() - 1) {
            throw new BadRequestException("File must include a valid extension.");
        }
        return filename.substring(dot + 1).toLowerCase();
    }
}
