package com.skill2refer.entity;

public enum ComplaintStatus {
    OPEN("Open"),
    UNDER_REVIEW("Under Review"),
    RESOLVED("Resolved"),
    REJECTED("Rejected");

    private final String label;

    ComplaintStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static ComplaintStatus fromLabel(String value) {
        if (value == null) return OPEN;
        String normalized = value.trim();
        for (ComplaintStatus s : values()) {
            if (s.label.equalsIgnoreCase(normalized) || s.name().equalsIgnoreCase(normalized)) {
                return s;
            }
        }
        throw new IllegalArgumentException("Invalid complaint status: " + value);
    }
}
