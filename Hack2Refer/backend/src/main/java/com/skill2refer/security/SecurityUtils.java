package com.skill2refer.security;

import com.skill2refer.exception.ForbiddenOperationException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static UserPrincipal getCurrentUserPrincipal() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserPrincipal principal)) {
            throw new ForbiddenOperationException("Authenticated user context not found.");
        }
        return principal;
    }

    public static Long getCurrentUserId() {
        return getCurrentUserPrincipal().getId();
    }
}
