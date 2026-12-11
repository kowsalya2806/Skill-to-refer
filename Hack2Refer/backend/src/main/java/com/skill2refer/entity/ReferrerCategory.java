package com.skill2refer.entity;

public enum ReferrerCategory {
    COMPANY_EMPLOYEE("Company Employee"),
    AUTHORIZED_PARTNER("Officially Authorized Referral Partner");

    private final String label;

    ReferrerCategory(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static ReferrerCategory fromLabel(String value) {
        if (value == null) return COMPANY_EMPLOYEE;
        String normalized = value.trim();
        for (ReferrerCategory c : values()) {
            if (c.label.equalsIgnoreCase(normalized) || c.name().equalsIgnoreCase(normalized)) {
                return c;
            }
        }
        return COMPANY_EMPLOYEE;
    }
}
