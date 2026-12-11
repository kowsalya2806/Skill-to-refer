package com.skill2refer.entity;

public enum RoleName {
    CANDIDATE,
    REFERRER,
    ADMIN;

    public String toClientRole() {
        return this.name().toLowerCase();
    }

    public static RoleName fromClientRole(String value) {
        if (value == null) return CANDIDATE;
        return switch (value.trim().toLowerCase()) {
            case "referrer" -> REFERRER;
            case "admin" -> ADMIN;
            default -> CANDIDATE;
        };
    }
}
