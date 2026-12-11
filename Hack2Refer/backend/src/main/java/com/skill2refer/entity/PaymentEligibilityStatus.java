package com.skill2refer.entity;

public enum PaymentEligibilityStatus {
    NOT_ELIGIBLE("Not Eligible"),
    PENDING("Pending"),
    PAID("Paid"),
    FAILED("Failed");

    private final String label;

    PaymentEligibilityStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
