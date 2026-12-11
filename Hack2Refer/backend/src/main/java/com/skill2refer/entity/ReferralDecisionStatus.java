package com.skill2refer.entity;

public enum ReferralDecisionStatus {
    PENDING("Pending"),
    APPROVED("Approved"),
    REJECTED("Rejected");

    private final String label;

    ReferralDecisionStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
