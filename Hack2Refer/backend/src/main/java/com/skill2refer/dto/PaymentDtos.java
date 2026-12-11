package com.skill2refer.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PaymentDtos {

    public static class SimulatedPaymentRequest {
        @NotNull(message = "Application ID is required")
        private Long applicationId;
        private String method;
        private String cardNumber;

        public Long getApplicationId() { return applicationId; }
        public void setApplicationId(Long applicationId) { this.applicationId = applicationId; }
        public String getMethod() { return method; }
        public void setMethod(String method) { this.method = method; }
        public String getCardNumber() { return cardNumber; }
        public void setCardNumber(String cardNumber) { this.cardNumber = cardNumber; }
    }

    public static class PaymentDto {
        private String id; // Transaction reference e.g. TXN-948201
        private Long numericId;
        private Long referralRequestId;
        private Long applicationId;
        private Long jobId;
        private String jobTitle;
        private String company;
        private Long candidateId;
        private String candidateName;
        private String candidateEmail;
        private Long referrerId;
        private String referrerName;
        private String referrerEmail;
        private BigDecimal amount;
        private String currency;
        private String paymentMethod;
        private String cardNumberLast4;
        private String status;
        private boolean isSimulated;
        private String transactionHash;
        private String receiptNumber;
        private String receiptUrl;
        private String notes;
        private LocalDateTime paidAt;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public Long getNumericId() { return numericId; }
        public void setNumericId(Long numericId) { this.numericId = numericId; }
        public Long getReferralRequestId() { return referralRequestId; }
        public void setReferralRequestId(Long referralRequestId) { this.referralRequestId = referralRequestId; }
        public Long getApplicationId() { return applicationId; }
        public void setApplicationId(Long applicationId) { this.applicationId = applicationId; }
        public Long getJobId() { return jobId; }
        public void setJobId(Long jobId) { this.jobId = jobId; }
        public String getJobTitle() { return jobTitle; }
        public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }
        public String getCompany() { return company; }
        public void setCompany(String company) { this.company = company; }
        public Long getCandidateId() { return candidateId; }
        public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
        public String getCandidateName() { return candidateName; }
        public void setCandidateName(String candidateName) { this.candidateName = candidateName; }
        public String getCandidateEmail() { return candidateEmail; }
        public void setCandidateEmail(String candidateEmail) { this.candidateEmail = candidateEmail; }
        public Long getReferrerId() { return referrerId; }
        public void setReferrerId(Long referrerId) { this.referrerId = referrerId; }
        public String getReferrerName() { return referrerName; }
        public void setReferrerName(String referrerName) { this.referrerName = referrerName; }
        public String getReferrerEmail() { return referrerEmail; }
        public void setReferrerEmail(String referrerEmail) { this.referrerEmail = referrerEmail; }
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
        public String getCurrency() { return currency; }
        public void setCurrency(String currency) { this.currency = currency; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public String getCardNumberLast4() { return cardNumberLast4; }
        public void setCardNumberLast4(String cardNumberLast4) { this.cardNumberLast4 = cardNumberLast4; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public boolean isSimulated() { return isSimulated; }
        public void setSimulated(boolean simulated) { isSimulated = simulated; }
        public String getTransactionHash() { return transactionHash; }
        public void setTransactionHash(String transactionHash) { this.transactionHash = transactionHash; }
        public String getReceiptNumber() { return receiptNumber; }
        public void setReceiptNumber(String receiptNumber) { this.receiptNumber = receiptNumber; }
        public String getReceiptUrl() { return receiptUrl; }
        public void setReceiptUrl(String receiptUrl) { this.receiptUrl = receiptUrl; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public LocalDateTime getPaidAt() { return paidAt; }
        public void setPaidAt(LocalDateTime paidAt) { this.paidAt = paidAt; }
    }
}
