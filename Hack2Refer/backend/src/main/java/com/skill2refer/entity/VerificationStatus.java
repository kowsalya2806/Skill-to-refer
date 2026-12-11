package com.skill2refer.entity;

public enum VerificationStatus {
    PENDING_VERIFICATION("Pending Verification"),
    APPROVED("Approved"),
    REJECTED("Rejected"),
    ADDITIONAL_INFO_REQUIRED("Additional Information Required"),
    REVOKED("Revoked");

    private final String label;

    VerificationStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static VerificationStatus fromLabel(String value) {
        if (value == null) return PENDING_VERIFICATION;
        String normalized = value.trim();
        for (VerificationStatus s : values()) {
            if (s.label.equalsIgnoreCase(normalized) || s.name().equalsIgnoreCase(normalized)) {
                return s;
            }
        }
        throw new IllegalArgumentException("Invalid verification status: " + value);
    }
}
