package com.skill2refer.entity;

public enum ApplicationStatus {
    REFERRAL_REQUESTED("Referral Requested"),
    UNDER_REFERRER_REVIEW("Under Referrer Review"),
    APPROVED("Approved"),
    PAYMENT_PENDING("Payment Pending"),
    PAYMENT_SUCCESSFUL("Payment Successful"),
    REFERRAL_SUBMITTED("Referral Submitted"),
    APPLICATION_UNDER_REVIEW("Application Under Review"),
    INTERVIEW_SCHEDULED("Interview Scheduled"),
    SELECTED("Selected"),
    REJECTED("Rejected"),
    NOT_SELECTED("Not Selected");

    private final String label;

    ApplicationStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static ApplicationStatus fromLabel(String value) {
        if (value == null) return REFERRAL_REQUESTED;
        String normalized = value.trim();
        for (ApplicationStatus s : values()) {
            if (s.label.equalsIgnoreCase(normalized) || s.name().equalsIgnoreCase(normalized)) {
                return s;
            }
        }
        return REFERRAL_REQUESTED;
    }
}
