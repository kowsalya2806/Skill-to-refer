package com.skill2refer.service;

import com.skill2refer.dto.AuthDtos;
import com.skill2refer.entity.*;
import com.skill2refer.exception.BadRequestException;
import com.skill2refer.exception.ConflictException;
import com.skill2refer.exception.ForbiddenOperationException;
import com.skill2refer.exception.ResourceNotFoundException;
import com.skill2refer.repository.*;
import com.skill2refer.security.JwtTokenProvider;
import com.skill2refer.security.UserPrincipal;
import com.skill2refer.util.DtoMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final ReferrerProfileRepository referrerProfileRepository;
    private final ReferrerVerificationLogRepository verificationLogRepository;
    private final StoredFileRepository storedFileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthService(
        UserRepository userRepository,
        RoleRepository roleRepository,
        CandidateProfileRepository candidateProfileRepository,
        ReferrerProfileRepository referrerProfileRepository,
        ReferrerVerificationLogRepository verificationLogRepository,
        StoredFileRepository storedFileRepository,
        PasswordEncoder passwordEncoder,
        JwtTokenProvider jwtTokenProvider
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.referrerProfileRepository = referrerProfileRepository;
        this.verificationLogRepository = verificationLogRepository;
        this.storedFileRepository = storedFileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @Transactional
    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        String cleanEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(cleanEmail)) {
            throw new ConflictException("An account with this email address already exists.");
        }

        // Security rule: Never allow self-registration as ADMIN
        RoleName targetRoleName = RoleName.fromClientRole(request.getRole());
        if (targetRoleName == RoleName.ADMIN) {
            throw new ForbiddenOperationException("Self-registration as Admin is not allowed.");
        }

        Role role = roleRepository.findByName(targetRoleName)
            .orElseThrow(() -> new IllegalStateException("Role not seeded: " + targetRoleName));

        User user = new User();
        user.setRole(role);
        user.setFullName(request.getName().trim());
        user.setEmail(cleanEmail);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setStatus(AccountStatus.ACTIVE);
        user.setAvatarUrl("https://api.dicebear.com/7.x/initials/svg?seed="
            + URLEncoder.encode(request.getName().trim(), StandardCharsets.UTF_8)
            + "&backgroundColor=8b5cf6,6366f1");

        User savedUser = userRepository.save(user);

        CandidateProfile candidateProfile = null;
        ReferrerProfile referrerProfile = null;

        if (targetRoleName == RoleName.REFERRER) {
            if (request.getCompany() == null || request.getCompany().trim().isEmpty()) {
                throw new BadRequestException("Company name is required for referrer registration.");
            }
            if (request.getDesignation() == null || request.getDesignation().trim().isEmpty()) {
                throw new BadRequestException("Job designation is required for referrer registration.");
            }

            referrerProfile = new ReferrerProfile();
            referrerProfile.setUser(savedUser);
            referrerProfile.setReferrerCategory(ReferrerCategory.fromLabel(request.getReferrerCategory()));
            referrerProfile.setCompanyName(request.getCompany().trim());
            referrerProfile.setDesignation(request.getDesignation().trim());
            // Strict rule: newly registered referrers ALWAYS start as Pending Verification
            referrerProfile.setVerificationStatus(VerificationStatus.PENDING_VERIFICATION);

            if (request.getProofFileId() != null) {
                StoredFile file = storedFileRepository.findById(request.getProofFileId())
                    .orElseThrow(() -> new ResourceNotFoundException("Uploaded proof file not found."));
                referrerProfile.setProofFile(file);
                referrerProfile.setProofFileName(file.getOriginalFileName());
                referrerProfile.setProofFileType(file.getContentType());
                referrerProfile.setProofFileUrl("/api/files/" + file.getId());
            } else {
                referrerProfile.setProofFileName(
                    request.getProofName() != null && !request.getProofName().trim().isEmpty()
                        ? request.getProofName().trim()
                        : "employment-proof.pdf"
                );
            }

            referrerProfile = referrerProfileRepository.save(referrerProfile);

            ReferrerVerificationLog log = new ReferrerVerificationLog();
            log.setReferrerProfile(referrerProfile);
            log.setAction(VerificationStatus.PENDING_VERIFICATION);
            log.setReason("New referrer account submitted for Admin verification.");
            log.setPerformedBy(savedUser);
            log.setPerformedByName("System Registration");
            log.setProofSnapshotName(referrerProfile.getProofFileName());
            log.setProofSnapshotUrl(referrerProfile.getProofFileUrl());
            verificationLogRepository.save(log);
        } else {
            candidateProfile = new CandidateProfile();
            candidateProfile.setUser(savedUser);
            candidateProfile.setProfessionalTitle(
                request.getTitle() != null && !request.getTitle().trim().isEmpty()
                    ? request.getTitle().trim()
                    : "Software Engineer Candidate"
            );
            candidateProfile.setEducation(request.getEducation());
            candidateProfile.setExperienceYears(request.getExperienceYears() != null ? request.getExperienceYears() : 0);
            candidateProfile.replaceSkills(
                request.getSkills() != null && !request.getSkills().isEmpty()
                    ? request.getSkills()
                    : List.of("React", "JavaScript")
            );
            candidateProfile = candidateProfileRepository.save(candidateProfile);
        }

        String token = jwtTokenProvider.generateToken(new UserPrincipal(savedUser));
        return new AuthDtos.AuthResponse(token, DtoMapper.toUserDto(savedUser, candidateProfile, referrerProfile));
    }

    @Transactional(readOnly = true)
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        User user = resolveUserByEmailWithDemoAlias(request.getEmail());
        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Invalid email or password. Please check your credentials.");
        }
        if (user.getStatus() == AccountStatus.DEACTIVATED) {
            throw new ForbiddenOperationException("Your account has been deactivated by the platform administrator. Access denied.");
        }

        String token = jwtTokenProvider.generateToken(new UserPrincipal(user));
        return new AuthDtos.AuthResponse(token, buildUserDto(user));
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserDto getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return buildUserDto(user);
    }

    @Transactional
    public void changePassword(Long userId, AuthDtos.ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password does not match.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public String forgotPassword(String email) {
        User user = resolveUserByEmailWithDemoAlias(email);
        if (user == null) {
            throw new ResourceNotFoundException("No account registered with this email address.");
        }
        return "Password recovery instructions have been simulated for " + user.getEmail() + ". Contact support or admin to reset credentials.";
    }

    public AuthDtos.UserDto buildUserDto(User user) {
        CandidateProfile candProfile = user.getRole().getName() == RoleName.CANDIDATE
            ? candidateProfileRepository.findByUser_Id(user.getId()).orElse(null)
            : null;
        ReferrerProfile refProfile = user.getRole().getName() == RoleName.REFERRER
            ? referrerProfileRepository.findByUser_Id(user.getId()).orElse(null)
            : null;
        return DtoMapper.toUserDto(user, candProfile, refProfile);
    }

    private User resolveUserByEmailWithDemoAlias(String emailInput) {
        String cleanEmail = emailInput.trim().toLowerCase();
        return userRepository.findByEmailIgnoreCase(cleanEmail)
            .or(() -> {
                if (cleanEmail.endsWith("@hack2refer.com")) {
                    return userRepository.findByEmailIgnoreCase(cleanEmail.replace("@hack2refer.com", "@skill2refer.com"));
                }
                return java.util.Optional.empty();
            })
            .orElse(null);
    }
}
