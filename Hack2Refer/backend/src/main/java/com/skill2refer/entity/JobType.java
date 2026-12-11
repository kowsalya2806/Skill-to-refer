package com.skill2refer.entity;

public enum JobType {
    FULL_TIME("Full-time"),
    PART_TIME("Part-time"),
    CONTRACT("Contract");

    private final String label;

    JobType(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static JobType fromLabel(String value) {
        if (value == null) return FULL_TIME;
        String normalized = value.trim();
        for (JobType t : values()) {
            if (t.label.equalsIgnoreCase(normalized) || t.name().equalsIgnoreCase(normalized)) {
                return t;
            }
        }
        return FULL_TIME;
    }
}
