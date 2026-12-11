package com.skill2refer.entity;

public enum WorkplaceType {
    REMOTE("Remote"),
    HYBRID("Hybrid"),
    ON_SITE("On-site");

    private final String label;

    WorkplaceType(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static WorkplaceType fromLabel(String value) {
        if (value == null) return HYBRID;
        String normalized = value.trim();
        for (WorkplaceType t : values()) {
            if (t.label.equalsIgnoreCase(normalized) || t.name().equalsIgnoreCase(normalized)) {
                return t;
            }
        }
        return HYBRID;
    }
}
