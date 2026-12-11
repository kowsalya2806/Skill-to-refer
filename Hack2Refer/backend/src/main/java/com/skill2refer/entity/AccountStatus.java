package com.skill2refer.entity;

public enum AccountStatus {
    ACTIVE,
    DEACTIVATED;

    public String toClientStatus() {
        return this == DEACTIVATED ? "deactivated" : "active";
    }
}
