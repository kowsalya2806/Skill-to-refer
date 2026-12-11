package com.skill2refer.entity;

public enum CertificateSummaryStatus {
    PENDING("Pending"),
    VERIFIED("Verified"),
    REJECTED("Rejected"),
    ADDITIONAL_INFO_REQUIRED("Additional Information Required");

    private final String label;

    CertificateSummaryStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
