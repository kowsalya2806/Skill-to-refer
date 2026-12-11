package com.skill2refer.entity;

public enum JobStatus {
    ACTIVE("Active"),
    INACTIVE("Inactive"),
    DRAFT("Draft"),
    CLOSED("Closed"),
    REMOVED("Removed");

    private final String label;

    JobStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static JobStatus fromLabel(String value) {
        if (value == null) return ACTIVE;
        String normalized = value.trim();
        for (JobStatus s : values()) {
            if (s.label.equalsIgnoreCase(normalized) || s.name().equalsIgnoreCase(normalized)) {
                return s;
            }
        }
        throw new IllegalArgumentException("Invalid job status: " + value);
    }
}
