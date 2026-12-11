package com.skill2refer.entity;

public enum ComplaintPriority {
    LOW("Low"),
    MEDIUM("Medium"),
    HIGH("High"),
    CRITICAL("Critical");

    private final String label;

    ComplaintPriority(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static ComplaintPriority fromLabel(String value) {
        if (value == null) return MEDIUM;
        String normalized = value.trim();
        for (ComplaintPriority p : values()) {
            if (p.label.equalsIgnoreCase(normalized) || p.name().equalsIgnoreCase(normalized)) {
                return p;
            }
        }
        return MEDIUM;
    }
}
