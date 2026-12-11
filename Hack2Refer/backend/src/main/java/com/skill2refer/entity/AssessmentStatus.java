package com.skill2refer.entity;

public enum AssessmentStatus {
    PENDING("Pending"),
    PASSED("Passed"),
    FAILED("Failed");

    private final String label;

    AssessmentStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
