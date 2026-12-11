package com.skill2refer.entity;

public enum InterviewStatus {
    PENDING("Pending"),
    COMPLETED("Completed");

    private final String label;

    InterviewStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
