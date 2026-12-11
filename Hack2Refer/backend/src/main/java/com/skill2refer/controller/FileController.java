package com.skill2refer.controller;

import com.skill2refer.dto.FileDtos;
import com.skill2refer.entity.FileCategory;
import com.skill2refer.entity.StoredFile;
import com.skill2refer.exception.BadRequestException;
import com.skill2refer.security.SecurityUtils;
import com.skill2refer.security.UserPrincipal;
import com.skill2refer.service.FileStorageService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileStorageService fileStorageService;

    public FileController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FileDtos.StoredFileDto> uploadFile(
        @RequestParam("file") MultipartFile file,
        @RequestParam(value = "category", defaultValue = "CERTIFICATE") String category
    ) {
        FileCategory parsedCategory;
        try {
            parsedCategory = FileCategory.valueOf(category.trim().toUpperCase().replace('-', '_').replace(' ', '_'));
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Unsupported file category: " + category);
        }
        return ResponseEntity.ok(fileStorageService.storeFile(file, parsedCategory, SecurityUtils.getCurrentUserId()));
    }

    @GetMapping("/{fileId}")
    public ResponseEntity<Resource> getFile(@PathVariable Long fileId) {
        UserPrincipal principal = SecurityUtils.getCurrentUserPrincipal();
        StoredFile meta = fileStorageService.getAuthorizedFileMeta(fileId, principal.getId(), principal.getRole());
        Resource resource = fileStorageService.loadAsResource(meta);
        MediaType mediaType;
        try {
            mediaType = MediaType.parseMediaType(meta.getContentType());
        } catch (Exception ex) {
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }
        return ResponseEntity.ok()
            .contentType(mediaType)
            .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + meta.getOriginalFileName().replace("\"", "") + "\"")
            .body(resource);
    }
}
