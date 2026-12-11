# Skill2Refer – Complete MySQL Database Design (`skill2refer_db`)

**Project:** Skill2Refer – AI-Powered Job Referral and Candidate Assessment Platform  
**Database Engine:** MySQL 8.x  
**Schema / Database Name:** `skill2refer_db`  
**Backend Stack:** Java 21, Spring Boot 3.5.7, Spring Data JPA (Hibernate 6), MySQL Connector/J  
**Base Package:** `com.skill2refer`

---

## 1. Database Overview

The `skill2refer_db` database replaces the React frontend's client-side Local Storage persistence (`hack2refer_*` keys in `AuthContext` and `AppContext`) with a normalized relational MySQL schema.

It supports all three platform roles—**Candidate**, **Referrer**, and **Admin**—and preserves every workflow implemented in the existing React application:
- Role-based user registration, profile management, and account activation/deactivation.
- Referrer credential submission and Admin verification lifecycle (`Pending Verification`, `Approved`, `Rejected`, `Additional Information Required`, `Revoked`) with immutable verification audit logs.
- Referrer job vacancy publishing, required skills/qualifications/certificates configuration, and Admin vacancy moderation.
- Candidate job applications, duplicate-application prevention, and 9-stage milestone status history tracking.
- External course certificate uploads (file metadata + verification URL) and referrer verification audit history.
- Technical MCQ assessments, dynamic question banks, answer options, candidate attempt tracking, and per-question responses.
- AI-assisted mock interviews, video/text answer metadata, and simulated 5-category AI evaluation scorecards.
- Referrer manual approval/rejection decisions and internal portal referral submission tracking.
- Simulated referral fee payments, transaction references, and receipts.
- User support complaints/grievances with status history and user notifications.

---

## 2. Column & Data Type Standards

| Concept | MySQL Data Type | Rationale |
|---|---|---|
| Primary Keys (`id`) | `BIGINT AUTO_INCREMENT` | High-capacity, sequential surrogate keys optimal for InnoDB clustered indexes and JPA `GenerationType.IDENTITY`. |
| Short Codes / Labels / Emails | `VARCHAR(50)` – `VARCHAR(255)` | Variable-length UTF-8 (`utf8mb4`) strings sized appropriately per field. |
| Long Descriptions / Notes / Prompts | `TEXT` | Supports multi-paragraph job descriptions, feedback, explanations, and grievance details. |
| Monetary Values (`referral_fee`, `amount`) | `DECIMAL(10, 2)` | Exact fixed-point decimal precision for currency without floating-point rounding drift. |
| Percentages / Scores | `DECIMAL(5, 2)` | Supports exact values from `0.00` to `100.00` (e.g., `88.50`). |
| Dates (`issue_date`) | `DATE` | Calendar dates without time components. |
| Timestamps (`created_at`, `paid_at`, etc.) | `DATETIME` | Timezone-neutral UTC timestamps stored consistently by Hibernate/MySQL. |
| Boolean Flags | `BOOLEAN` (`TINYINT(1)`) | Clean boolean semantics (`is_correct`, `passed`, `is_read`, `is_simulated`, `is_completed`). |
| Controlled Statuses / Categories | `ENUM(...)` | Enforces exact valid state values matching frontend constants (`ROLES`, `VERIFICATION_STATUS`, `COMPLAINT_STATUS`, etc.). |

---

## 3. Complete Table Definitions

### A. User Management

#### 3.1 `roles`
- **Purpose:** Master lookup table restricting platform users strictly to the three canonical roles (`CANDIDATE`, `REFERRER`, `ADMIN`).
- **Primary Key:** `id`
- **Unique Constraints:** `uq_roles_name (name)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `name` | `ENUM('CANDIDATE','REFERRER','ADMIN')` | `NOT NULL` | — | **UNIQUE** |
| `description` | `VARCHAR(255)` | `NULL` | `NULL` | Human-readable role summary |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Row creation timestamp |

---

#### 3.2 `users`
- **Purpose:** Core user authentication, role assignment, avatar, bio, and account active/deactivated status across all roles.
- **Primary Key:** `id`
- **Foreign Keys:**
  - `role_id` → `roles(id)`
  - `deactivated_by` → `users(id)` (`ON DELETE SET NULL`)
- **Unique Constraints:** `uq_users_email (email)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `role_id` | `BIGINT` | `NOT NULL` | — | **FK** → `roles(id)` |
| `full_name` | `VARCHAR(150)` | `NOT NULL` | — | Display name |
| `email` | `VARCHAR(255)` | `NOT NULL` | — | **UNIQUE**; login identifier |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | — | Hashed password (never plaintext in DB) |
| `avatar_url` | `VARCHAR(500)` | `NULL` | `NULL` | Profile image URL |
| `bio` | `TEXT` | `NULL` | `NULL` | Shared biography for Candidate, Referrer, and Admin profiles |
| `status` | `ENUM('ACTIVE','DEACTIVATED')` | `NOT NULL` | `'ACTIVE'` | Admin account moderation status |
| `deactivation_reason` | `TEXT` | `NULL` | `NULL` | Mandatory justification if deactivated by Admin |
| `deactivated_at` | `DATETIME` | `NULL` | `NULL` | Timestamp of deactivation |
| `deactivated_by` | `BIGINT` | `NULL` | `NULL` | **FK** → `users(id)` |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Account registration timestamp |
| `updated_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Last update timestamp |

---

#### 3.3 `candidate_profiles`
- **Purpose:** Stores candidate-specific career information, education, years of experience, and uploaded resume file metadata (1-to-1 with `users`).
- **Primary Key:** `id`
- **Foreign Keys:** `user_id` → `users(id)` (`ON DELETE CASCADE`)
- **Unique Constraints:** `uq_candidate_profiles_user_id (user_id)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `user_id` | `BIGINT` | `NOT NULL` | — | **UNIQUE FK** → `users(id)` |
| `professional_title` | `VARCHAR(150)` | `NULL` | `'Software Engineer Candidate'` | e.g., Full Stack Software Engineer |
| `education` | `VARCHAR(255)` | `NULL` | `NULL` | e.g., B.S. in Computer Science |
| `experience_years` | `INT` | `NOT NULL` | `0` | Total years of experience |
| `resume_file_name` | `VARCHAR(255)` | `NULL` | `NULL` | Original uploaded resume filename |
| `resume_file_url` | `VARCHAR(500)` | `NULL` | `NULL` | Storage reference / URL |
| `resume_file_type` | `VARCHAR(100)` | `NULL` | `NULL` | MIME type (e.g., `application/pdf`) |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Creation timestamp |
| `updated_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Update timestamp |

---

#### 3.4 `candidate_skills`
- **Purpose:** Normalized list of technical skills owned by each candidate (1-to-Many with `candidate_profiles`).
- **Primary Key:** `id`
- **Foreign Keys:** `candidate_profile_id` → `candidate_profiles(id)` (`ON DELETE CASCADE`)
- **Unique Constraints:** `uq_candidate_skill (candidate_profile_id, skill_name)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `candidate_profile_id` | `BIGINT` | `NOT NULL` | — | **FK** → `candidate_profiles(id)` |
| `skill_name` | `VARCHAR(100)` | `NOT NULL` | — | e.g., React, Java, Spring Boot |

---

### B. Referrer Verification

#### 3.5 `referrer_profiles`
- **Purpose:** Stores referrer category, corporate employment details, uploaded employment/authorization proof metadata, and current Admin verification state (1-to-1 with `users`).
- **Primary Key:** `id`
- **Foreign Keys:**
  - `user_id` → `users(id)` (`ON DELETE CASCADE`)
  - `verified_by_user_id` → `users(id)` (`ON DELETE SET NULL`)
- **Unique Constraints:** `uq_referrer_profiles_user_id (user_id)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `user_id` | `BIGINT` | `NOT NULL` | — | **UNIQUE FK** → `users(id)` |
| `referrer_category` | `ENUM('COMPANY_EMPLOYEE','AUTHORIZED_PARTNER')` | `NOT NULL` | — | Matches `REFERRER_CATEGORIES` |
| `company_name` | `VARCHAR(150)` | `NOT NULL` | — | Employing company or partner agency |
| `designation` | `VARCHAR(150)` | `NOT NULL` | — | Job title / role |
| `verification_status` | `ENUM('PENDING_VERIFICATION','APPROVED','REJECTED','ADDITIONAL_INFO_REQUIRED','REVOKED')` | `NOT NULL` | `'PENDING_VERIFICATION'` | Only Admin can mutate this column |
| `verification_reason` | `TEXT` | `NULL` | `NULL` | Latest Admin decision note |
| `verified_by_user_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `users(id)` (Admin who reviewed) |
| `verified_at` | `DATETIME` | `NULL` | `NULL` | Latest Admin verification timestamp |
| `proof_file_name` | `VARCHAR(255)` | `NOT NULL` | — | Uploaded badge, offer letter, or partner agreement filename |
| `proof_file_url` | `VARCHAR(500)` | `NOT NULL` | — | Storage reference / URL |
| `proof_file_type` | `VARCHAR(100)` | `NULL` | `NULL` | MIME type (`application/pdf`, `image/png`, etc.) |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Submission timestamp |
| `updated_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Update timestamp |

---

#### 3.6 `referrer_verification_logs`
- **Purpose:** Immutable audit log of initial registration, proof resubmissions, and every Admin verification action (`VerifyReferrers.jsx` / `verificationLogs.js`).
- **Primary Key:** `id`
- **Foreign Keys:**
  - `referrer_profile_id` → `referrer_profiles(id)` (`ON DELETE CASCADE`)
  - `performed_by_user_id` → `users(id)` (`ON DELETE SET NULL`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `referrer_profile_id` | `BIGINT` | `NOT NULL` | — | **FK** → `referrer_profiles(id)` |
| `action` | `ENUM('PENDING_VERIFICATION','APPROVED','REJECTED','ADDITIONAL_INFO_REQUIRED','REVOKED')` | `NOT NULL` | — | Verification action recorded |
| `reason` | `TEXT` | `NOT NULL` | — | Justification / audit comment |
| `performed_by_user_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `users(id)` (`NULL` for automated registration log) |
| `performed_by_name` | `VARCHAR(150)` | `NOT NULL` | — | e.g., `Admin Supervisor` or `System Registration` |
| `proof_snapshot_name` | `VARCHAR(255)` | `NULL` | `NULL` | Snapshot of proof filename at time of review |
| `proof_snapshot_url` | `VARCHAR(500)` | `NULL` | `NULL` | Snapshot of proof URL at time of review |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Audit entry timestamp |

---

### C. Job Management

#### 3.7 `jobs`
- **Purpose:** Stores referral job vacancies published by verified referrers, along with assigned technical assessment, interview criteria, simulated referral fee, and Admin moderation status.
- **Primary Key:** `id`
- **Foreign Keys:**
  - `referrer_id` → `users(id)` (`ON DELETE RESTRICT`)
  - `assessment_id` → `assessments(id)` (`ON DELETE SET NULL`)
  - `removed_by_user_id` → `users(id)` (`ON DELETE SET NULL`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `referrer_id` | `BIGINT` | `NOT NULL` | — | **FK** → `users(id)` (Must have `APPROVED` referrer profile) |
| `assessment_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `assessments(id)` (Assigned MCQ assessment) |
| `title` | `VARCHAR(200)` | `NOT NULL` | — | Vacancy title |
| `company` | `VARCHAR(150)` | `NOT NULL` | — | Target hiring company |
| `location` | `VARCHAR(150)` | `NULL` | `NULL` | City / region |
| `workplace_type` | `ENUM('REMOTE','HYBRID','ON_SITE')` | `NOT NULL` | `'HYBRID'` | Workplace mode |
| `job_type` | `ENUM('FULL_TIME','PART_TIME','CONTRACT')` | `NOT NULL` | `'FULL_TIME'` | Employment type |
| `experience_level` | `VARCHAR(100)` | `NULL` | `NULL` | e.g., Senior (4-7 years) |
| `experience_requirements` | `TEXT` | `NULL` | `NULL` | Detailed experience requirement note |
| `salary_range` | `VARCHAR(100)` | `NOT NULL` | — | e.g., `$165,000 - $210,000` |
| `description` | `TEXT` | `NOT NULL` | — | Full role overview and responsibilities |
| `interview_criteria` | `TEXT` | `NULL` | `NULL` | Mock interview focus guidelines |
| `referral_fee` | `DECIMAL(10, 2)` | `NOT NULL` | `100.00` | Simulated referral reward/fee in USD |
| `openings_count` | `INT` | `NOT NULL` | `1` | Available referral slots |
| `status` | `ENUM('ACTIVE','DRAFT','CLOSED','REMOVED')` | `NOT NULL` | `'ACTIVE'` | Vacancy lifecycle & Admin moderation state |
| `removal_reason` | `TEXT` | `NULL` | `NULL` | Recorded if removed by Admin |
| `removed_by_user_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `users(id)` |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Publication/creation timestamp |
| `updated_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Last modification timestamp |

---

#### 3.8 `job_skills`
- **Purpose:** Normalized required technical skills per job vacancy (`requiredSkills[]`).
- **Primary Key:** `id`
- **Foreign Keys:** `job_id` → `jobs(id)` (`ON DELETE CASCADE`)
- **Unique Constraints:** `uq_job_skill (job_id, skill_name)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `job_id` | `BIGINT` | `NOT NULL` | — | **FK** → `jobs(id)` |
| `skill_name` | `VARCHAR(100)` | `NOT NULL` | — | Required skill tag |

---

#### 3.9 `job_qualifications`
- **Purpose:** Normalized list of minimum qualification bullet points per job (`qualifications[]`).
- **Primary Key:** `id`
- **Foreign Keys:** `job_id` → `jobs(id)` (`ON DELETE CASCADE`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `job_id` | `BIGINT` | `NOT NULL` | — | **FK** → `jobs(id)` |
| `qualification_text` | `TEXT` | `NOT NULL` | — | Individual qualification requirement |
| `display_order` | `INT` | `NOT NULL` | `1` | Ordering sequence |

---

#### 3.10 `job_required_certificates`
- **Purpose:** Normalized list of recommended/required external certificate titles for a job (`requiredCertificates[]`).
- **Primary Key:** `id`
- **Foreign Keys:** `job_id` → `jobs(id)` (`ON DELETE CASCADE`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `job_id` | `BIGINT` | `NOT NULL` | — | **FK** → `jobs(id)` |
| `certificate_name` | `VARCHAR(255)` | `NOT NULL` | — | Expected credential title |

---

### D. Candidate Applications & H. Referral Management

#### 3.11 `job_applications`
- **Purpose:** Stores each candidate's application to a specific job opening, tracking aggregated pipeline milestones (certificate review, assessment pass/fail, mock interview completion) and preventing duplicate applications.
- **Primary Key:** `id`
- **Foreign Keys:**
  - `job_id` → `jobs(id)` (`ON DELETE RESTRICT`)
  - `candidate_id` → `users(id)` (`ON DELETE RESTRICT`)
  - `referrer_id` → `users(id)` (`ON DELETE RESTRICT`)
- **Unique Constraints:** `uq_application_job_candidate (job_id, candidate_id)` — enforces one application per candidate per job.

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `job_id` | `BIGINT` | `NOT NULL` | — | **FK** → `jobs(id)` |
| `candidate_id` | `BIGINT` | `NOT NULL` | — | **FK** → `users(id)` |
| `referrer_id` | `BIGINT` | `NOT NULL` | — | **FK** → `users(id)` (Job owner at time of application) |
| `current_status` | `ENUM('REFERRAL_REQUESTED','UNDER_REFERRER_REVIEW','APPROVED','PAYMENT_PENDING','PAYMENT_SUCCESSFUL','REFERRAL_SUBMITTED','APPLICATION_UNDER_REVIEW','INTERVIEW_SCHEDULED','SELECTED','REJECTED','NOT_SELECTED')` | `NOT NULL` | `'REFERRAL_REQUESTED'` | Active pipeline status |
| `certificate_status` | `ENUM('PENDING','VERIFIED','REJECTED','ADDITIONAL_INFO_REQUIRED')` | `NOT NULL` | `'PENDING'` | Synchronized certificate review summary |
| `assessment_status` | `ENUM('PENDING','PASSED','FAILED')` | `NOT NULL` | `'PENDING'` | Technical assessment gate status |
| `assessment_score` | `DECIMAL(5, 2)` | `NULL` | `NULL` | Best/latest assessment percentage |
| `assessment_completed_at` | `DATETIME` | `NULL` | `NULL` | Completion timestamp |
| `interview_status` | `ENUM('PENDING','COMPLETED')` | `NOT NULL` | `'PENDING'` | Mock interview stage status |
| `interview_score` | `DECIMAL(5, 2)` | `NULL` | `NULL` | Latest AI overall score (`0`–`100`) |
| `interview_completed_at` | `DATETIME` | `NULL` | `NULL` | Mock interview completion timestamp |
| `applied_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Initial application timestamp |
| `updated_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Last update timestamp |

---

#### 3.12 `referral_requests`
- **Purpose:** Stores the referral fee snapshot, referrer human approval/rejection decision, payment eligibility state, and internal corporate referral portal submission record (1-to-1 with `job_applications`).
- **Primary Key:** `id`
- **Foreign Keys:**
  - `application_id` → `job_applications(id)` (`ON DELETE CASCADE`)
  - `decided_by_user_id` → `users(id)` (`ON DELETE SET NULL`)
- **Unique Constraints:** `uq_referral_request_application (application_id)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `application_id` | `BIGINT` | `NOT NULL` | — | **UNIQUE FK** → `job_applications(id)` |
| `referral_fee_amount` | `DECIMAL(10, 2)` | `NOT NULL` | — | Snapshot of `jobs.referral_fee` at application time |
| `decision_status` | `ENUM('PENDING','APPROVED','REJECTED')` | `NOT NULL` | `'PENDING'` | Manual referrer decision |
| `decided_by_user_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `users(id)` (Verified referrer) |
| `decided_at` | `DATETIME` | `NULL` | `NULL` | Decision timestamp |
| `referrer_feedback` | `TEXT` | `NULL` | `NULL` | Referrer feedback shown to candidate |
| `rejection_reason` | `TEXT` | `NULL` | `NULL` | Reason provided if rejected |
| `payment_status` | `ENUM('NOT_ELIGIBLE','PENDING','PAID','FAILED')` | `NOT NULL` | `'NOT_ELIGIBLE'` | Becomes `PENDING` only after `APPROVED` |
| `internal_portal_submitted` | `BOOLEAN` | `NOT NULL` | `FALSE` | Allowed `TRUE` only when `payment_status = 'PAID'` |
| `internal_reference_code` | `VARCHAR(100)` | `NULL` | `NULL` | Optional internal company requisition/referral ID |
| `submitted_to_portal_at` | `DATETIME` | `NULL` | `NULL` | Timestamp when referrer marked referral submitted |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Creation timestamp |
| `updated_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Update timestamp |

---

#### 3.13 `application_status_history`
- **Purpose:** Chronological audit trail powering the 9-stage timeline in `ReferralTracking.jsx` (`timeline[]`) and recording every transition across application and referral stages.
- **Primary Key:** `id`
- **Foreign Keys:**
  - `application_id` → `job_applications(id)` (`ON DELETE CASCADE`)
  - `changed_by_user_id` → `users(id)` (`ON DELETE SET NULL`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `application_id` | `BIGINT` | `NOT NULL` | — | **FK** → `job_applications(id)` |
| `stage_status` | `ENUM('REFERRAL_REQUESTED','UNDER_REFERRER_REVIEW','APPROVED','PAYMENT_PENDING','PAYMENT_SUCCESSFUL','REFERRAL_SUBMITTED','APPLICATION_UNDER_REVIEW','INTERVIEW_SCHEDULED','SELECTED','REJECTED','NOT_SELECTED')` | `NOT NULL` | — | Milestone status name |
| `description` | `VARCHAR(500)` | `NOT NULL` | — | Milestone description shown in timeline |
| `is_completed` | `BOOLEAN` | `NOT NULL` | `TRUE` | Completion indicator |
| `changed_by_user_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `users(id)` |
| `changed_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Timestamp of status transition |

---

### E. Certificates

#### 3.14 `certificates`
- **Purpose:** Stores external course certificates uploaded by candidates along with file metadata, external verification link, and current referrer verification status.
- **Primary Key:** `id`
- **Foreign Keys:**
  - `candidate_id` → `users(id)` (`ON DELETE CASCADE`)
  - `verified_by_user_id` → `users(id)` (`ON DELETE SET NULL`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `candidate_id` | `BIGINT` | `NOT NULL` | — | **FK** → `users(id)` |
| `certificate_name` | `VARCHAR(255)` | `NOT NULL` | — | e.g., Meta Frontend Developer Professional Certificate |
| `issuer` | `VARCHAR(150)` | `NOT NULL` | — | e.g., Coursera / Meta, AWS |
| `issue_date` | `DATE` | `NOT NULL` | — | Certificate issue date |
| `credential_code` | `VARCHAR(150)` | `NOT NULL` | — | External certificate ID (`META-FE-994821`) |
| `verification_url` | `VARCHAR(500)` | `NOT NULL` | — | External credential verification URL |
| `file_name` | `VARCHAR(255)` | `NOT NULL` | — | Uploaded proof filename |
| `file_url` | `VARCHAR(500)` | `NULL` | `NULL` | File storage path / URL |
| `file_type` | `VARCHAR(100)` | `NULL` | `NULL` | MIME type (`application/pdf`, `image/png`) |
| `file_size_bytes` | `BIGINT` | `NULL` | `NULL` | File size metadata in bytes |
| `verification_status` | `ENUM('PENDING_VERIFICATION','APPROVED','REJECTED','ADDITIONAL_INFO_REQUIRED')` | `NOT NULL` | `'PENDING_VERIFICATION'` | Matches `VERIFICATION_STATUS` |
| `verified_by_user_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `users(id)` (Referrer who reviewed) |
| `verified_at` | `DATETIME` | `NULL` | `NULL` | Timestamp of review |
| `reviewer_notes` | `TEXT` | `NULL` | `NULL` | Notes / rejection or info request message |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Upload timestamp |
| `updated_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Update timestamp |

---

#### 3.15 `certificate_verification_history`
- **Purpose:** Maintains an immutable audit trail of every certificate review action taken by referrers (`Approve`, `Reject`, `Request Additional Information`) and candidate re-uploads.
- **Primary Key:** `id`
- **Foreign Keys:**
  - `certificate_id` → `certificates(id)` (`ON DELETE CASCADE`)
  - `reviewed_by_user_id` → `users(id)` (`ON DELETE SET NULL`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `certificate_id` | `BIGINT` | `NOT NULL` | — | **FK** → `certificates(id)` |
| `status` | `ENUM('PENDING_VERIFICATION','APPROVED','REJECTED','ADDITIONAL_INFO_REQUIRED')` | `NOT NULL` | — | Recorded verification status |
| `notes` | `TEXT` | `NULL` | `NULL` | Reviewer comments |
| `reviewed_by_user_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `users(id)` |
| `reviewed_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Review action timestamp |

---

### F. Technical Assessments

#### 3.16 `assessments`
- **Purpose:** Stores timed multiple-choice technical assessments created by verified referrers (`CreateAssessment.jsx` / `ManageAssessments.jsx`).
- **Primary Key:** `id`
- **Foreign Keys:** `created_by_user_id` → `users(id)` (`ON DELETE SET NULL`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `created_by_user_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `users(id)` (Referrer creator) |
| `title` | `VARCHAR(255)` | `NOT NULL` | — | Assessment title |
| `description` | `TEXT` | `NULL` | `NULL` | Instructions & topic summary |
| `duration_minutes` | `INT` | `NOT NULL` | `15` | Countdown timer limit |
| `total_marks` | `INT` | `NOT NULL` | `100` | Maximum marks |
| `passing_percentage` | `DECIMAL(5, 2)` | `NOT NULL` | `70.00` | Minimum percentage required to pass |
| `max_attempts` | `INT` | `NOT NULL` | `2` | Allowed attempt ceiling per candidate |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Soft-delete / availability flag |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Creation timestamp |
| `updated_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Update timestamp |

---

#### 3.17 `assessment_questions`
- **Purpose:** Stores individual MCQ prompts and answer explanations belonging to an assessment.
- **Primary Key:** `id`
- **Foreign Keys:** `assessment_id` → `assessments(id)` (`ON DELETE CASCADE`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `assessment_id` | `BIGINT` | `NOT NULL` | — | **FK** → `assessments(id)` |
| `question_text` | `TEXT` | `NOT NULL` | — | Technical question prompt |
| `explanation` | `TEXT` | `NULL` | `NULL` | Post-submission answer explanation |
| `marks` | `INT` | `NOT NULL` | `1` | Question weight |
| `question_order` | `INT` | `NOT NULL` | `1` | Display sequence |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Creation timestamp |

---

#### 3.18 `assessment_question_options`
- **Purpose:** Normalized answer choices for each MCQ question, explicitly flagging the correct option.
- **Primary Key:** `id`
- **Foreign Keys:** `question_id` → `assessment_questions(id)` (`ON DELETE CASCADE`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `question_id` | `BIGINT` | `NOT NULL` | — | **FK** → `assessment_questions(id)` |
| `option_text` | `VARCHAR(500)` | `NOT NULL` | — | Choice text |
| `is_correct` | `BOOLEAN` | `NOT NULL` | `FALSE` | `TRUE` for the correct answer option |
| `option_order` | `INT` | `NOT NULL` | `1` | Choice order (A, B, C, D) |

---

#### 3.19 `assessment_attempts`
- **Purpose:** Records each candidate's timed assessment execution, score, pass/fail result, and attempt count.
- **Primary Key:** `id`
- **Foreign Keys:**
  - `assessment_id` → `assessments(id)` (`ON DELETE RESTRICT`)
  - `candidate_id` → `users(id)` (`ON DELETE CASCADE`)
  - `application_id` → `job_applications(id)` (`ON DELETE SET NULL`)
- **Unique Constraints:** `uq_attempt_candidate_assessment_num (assessment_id, candidate_id, attempt_number)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `assessment_id` | `BIGINT` | `NOT NULL` | — | **FK** → `assessments(id)` |
| `candidate_id` | `BIGINT` | `NOT NULL` | — | **FK** → `users(id)` |
| `application_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `job_applications(id)` |
| `attempt_number` | `INT` | `NOT NULL` | `1` | Sequential attempt number (capped by `max_attempts`) |
| `total_questions` | `INT` | `NOT NULL` | — | Total questions evaluated |
| `correct_count` | `INT` | `NOT NULL` | `0` | Number of correct responses |
| `score_percentage` | `DECIMAL(5, 2)` | `NOT NULL` | `0.00` | Calculated percentage score |
| `passed` | `BOOLEAN` | `NOT NULL` | `FALSE` | `TRUE` if `score_percentage >= passing_percentage` |
| `started_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Attempt start time |
| `submitted_at` | `DATETIME` | `NULL` | `NULL` | Manual or auto-timer submission timestamp |

---

#### 3.20 `assessment_attempt_answers`
- **Purpose:** Records the option selected by the candidate for each question within an attempt.
- **Primary Key:** `id`
- **Foreign Keys:**
  - `attempt_id` → `assessment_attempts(id)` (`ON DELETE CASCADE`)
  - `question_id` → `assessment_questions(id)` (`ON DELETE CASCADE`)
  - `selected_option_id` → `assessment_question_options(id)` (`ON DELETE SET NULL`)
- **Unique Constraints:** `uq_attempt_answer (attempt_id, question_id)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `attempt_id` | `BIGINT` | `NOT NULL` | — | **FK** → `assessment_attempts(id)` |
| `question_id` | `BIGINT` | `NOT NULL` | — | **FK** → `assessment_questions(id)` |
| `selected_option_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `assessment_question_options(id)` (`NULL` if skipped) |
| `is_correct` | `BOOLEAN` | `NOT NULL` | `FALSE` | Evaluated correctness snapshot |

---

### G. Mock Interviews

#### 3.21 `mock_interview_questions`
- **Purpose:** Stores mock interview prompts and technical focus areas (`MockInterview.jsx`), optionally scoped to a specific job or available as default platform prompts.
- **Primary Key:** `id`
- **Foreign Keys:** `job_id` → `jobs(id)` (`ON DELETE CASCADE`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `job_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `jobs(id)` (`NULL` = shared/default question) |
| `question_text` | `TEXT` | `NOT NULL` | — | Interview prompt |
| `focus_area` | `VARCHAR(200)` | `NOT NULL` | — | e.g., React Performance & Reconciliation |
| `display_order` | `INT` | `NOT NULL` | `1` | Sequence order |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Active status flag |

---

#### 3.22 `mock_interview_sessions`
- **Purpose:** Represents a candidate's AI-assisted mock interview attempt tied to an application (gated by passing the required technical assessment).
- **Primary Key:** `id`
- **Foreign Keys:**
  - `application_id` → `job_applications(id)` (`ON DELETE CASCADE`)
  - `job_id` → `jobs(id)` (`ON DELETE RESTRICT`)
  - `candidate_id` → `users(id)` (`ON DELETE CASCADE`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `application_id` | `BIGINT` | `NOT NULL` | — | **FK** → `job_applications(id)` |
| `job_id` | `BIGINT` | `NOT NULL` | — | **FK** → `jobs(id)` |
| `candidate_id` | `BIGINT` | `NOT NULL` | — | **FK** → `users(id)` |
| `response_mode` | `ENUM('VIDEO','TEXT')` | `NOT NULL` | `'TEXT'` | Indicates whether video recording or text fallback was used |
| `status` | `ENUM('IN_PROGRESS','COMPLETED','EVALUATED')` | `NOT NULL` | `'IN_PROGRESS'` | Session lifecycle state |
| `started_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Session start time |
| `completed_at` | `DATETIME` | `NULL` | `NULL` | Session completion time |

---

#### 3.23 `mock_interview_responses`
- **Purpose:** Stores the candidate's text transcript and/or recorded video metadata for each mock interview question.
- **Primary Key:** `id`
- **Foreign Keys:**
  - `session_id` → `mock_interview_sessions(id)` (`ON DELETE CASCADE`)
  - `question_id` → `mock_interview_questions(id)` (`ON DELETE RESTRICT`)
- **Unique Constraints:** `uq_session_question_response (session_id, question_id)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `session_id` | `BIGINT` | `NOT NULL` | — | **FK** → `mock_interview_sessions(id)` |
| `question_id` | `BIGINT` | `NOT NULL` | — | **FK** → `mock_interview_questions(id)` |
| `text_answer` | `TEXT` | `NULL` | `NULL` | Candidate written answer / transcript |
| `video_file_name` | `VARCHAR(255)` | `NULL` | `NULL` | Video recording filename metadata |
| `video_file_url` | `VARCHAR(500)` | `NULL` | `NULL` | Video recording storage reference |
| `answered_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Response submission timestamp |

---

#### 3.24 `mock_interview_reports`
- **Purpose:** Stores the simulated AI diagnostic scorecard (`InterviewReport.jsx` / `ManageInterviews.jsx`) for a completed interview session (1-to-1 with `mock_interview_sessions`).
- **Primary Key:** `id`
- **Foreign Keys:** `session_id` → `mock_interview_sessions(id)` (`ON DELETE CASCADE`)
- **Unique Constraints:** `uq_report_session (session_id)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `session_id` | `BIGINT` | `NOT NULL` | — | **UNIQUE FK** → `mock_interview_sessions(id)` |
| `overall_score` | `DECIMAL(5, 2)` | `NOT NULL` | — | Composite score out of 100 |
| `technical_knowledge_score` | `DECIMAL(5, 2)` | `NOT NULL` | — | Category 1 score |
| `answer_relevance_score` | `DECIMAL(5, 2)` | `NOT NULL` | — | Category 2 score |
| `concept_understanding_score` | `DECIMAL(5, 2)` | `NOT NULL` | — | Category 3 score |
| `problem_solving_score` | `DECIMAL(5, 2)` | `NOT NULL` | — | Category 4 score |
| `communication_clarity_score` | `DECIMAL(5, 2)` | `NOT NULL` | — | Category 5 score |
| `recommendation_summary` | `TEXT` | `NOT NULL` | — | AI diagnostic recommendation for referrer review |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Report generation timestamp |

---

#### 3.25 `mock_interview_report_points`
- **Purpose:** Normalized bullet points for `strengths[]` and `improvements[]` in AI evaluation scorecards.
- **Primary Key:** `id`
- **Foreign Keys:** `report_id` → `mock_interview_reports(id)` (`ON DELETE CASCADE`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `report_id` | `BIGINT` | `NOT NULL` | — | **FK** → `mock_interview_reports(id)` |
| `point_type` | `ENUM('STRENGTH','IMPROVEMENT')` | `NOT NULL` | — | Distinguishes strengths vs improvement areas |
| `content` | `TEXT` | `NOT NULL` | — | Bullet text |
| `display_order` | `INT` | `NOT NULL` | `1` | Display sequence |

---

### I. Payments (Simulated)

#### 3.26 `payments`
- **Purpose:** Stores simulated referral fee payment transactions, method metadata, transaction references, and simulated receipts (`Payments.jsx` / `ManagePayments.jsx`).
- **Primary Key:** `id`
- **Foreign Keys:**
  - `referral_request_id` → `referral_requests(id)` (`ON DELETE RESTRICT`)
  - `application_id` → `job_applications(id)` (`ON DELETE RESTRICT`)
  - `candidate_id` → `users(id)` (`ON DELETE RESTRICT`)
  - `referrer_id` → `users(id)` (`ON DELETE RESTRICT`)
- **Unique Constraints:**
  - `uq_payments_transaction_reference (transaction_reference)`
  - `uq_payments_receipt_number (receipt_number)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `referral_request_id` | `BIGINT` | `NOT NULL` | — | **FK** → `referral_requests(id)` |
| `application_id` | `BIGINT` | `NOT NULL` | — | **FK** → `job_applications(id)` |
| `candidate_id` | `BIGINT` | `NOT NULL` | — | **FK** → `users(id)` |
| `referrer_id` | `BIGINT` | `NOT NULL` | — | **FK** → `users(id)` |
| `transaction_reference` | `VARCHAR(100)` | `NOT NULL` | — | **UNIQUE** (e.g., `TXN-948201`) |
| `transaction_hash` | `VARCHAR(150)` | `NULL` | `NULL` | Simulated reference hash (e.g., `tx_sim_...`) |
| `amount` | `DECIMAL(10, 2)` | `NOT NULL` | — | Fee paid (`referral_fee_amount`) |
| `currency` | `VARCHAR(10)` | `NOT NULL` | `'USD'` | Currency code |
| `payment_method` | `VARCHAR(100)` | `NOT NULL` | `'Credit Card (Simulated)'` | Payment method label |
| `card_last4` | `VARCHAR(4)` | `NULL` | `NULL` | Masked last 4 digits (`4242`) or `NULL` |
| `status` | `ENUM('PENDING','SUCCESSFUL','FAILED','REFUNDED')` | `NOT NULL` | `'PENDING'` | Matches `ManagePayments.jsx` statuses |
| `is_simulated` | `BOOLEAN` | `NOT NULL` | `TRUE` | Explicitly marks demo/sandbox transactions |
| `receipt_number` | `VARCHAR(100)` | `NULL` | `NULL` | **UNIQUE** receipt identifier |
| `receipt_url` | `VARCHAR(500)` | `NULL` | `NULL` | Receipt URL / reference |
| `notes` | `TEXT` | `NULL` | `NULL` | Escrow / failure / simulation notes |
| `paid_at` | `DATETIME` | `NULL` | `NULL` | Payment completion timestamp |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Transaction initialization timestamp |

---

### J. Complaints and Notifications

#### 3.27 `complaints`
- **Purpose:** Stores support requests and grievances submitted by Candidates or Referrers (`CandidateLayout.jsx`, `ReferrerLayout.jsx`, `Complaints.jsx`).
- **Primary Key:** `id`
- **Foreign Keys:** `submitted_by_user_id` → `users(id)` (`ON DELETE CASCADE`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `submitted_by_user_id` | `BIGINT` | `NOT NULL` | — | **FK** → `users(id)` |
| `submitter_role` | `ENUM('CANDIDATE','REFERRER')` | `NOT NULL` | — | Role context when filed |
| `category` | `VARCHAR(100)` | `NOT NULL` | — | e.g., Referral Process, Assessment Dispute |
| `subject` | `VARCHAR(255)` | `NOT NULL` | — | Ticket title / summary |
| `description` | `TEXT` | `NOT NULL` | — | Detailed grievance explanation |
| `priority` | `ENUM('LOW','MEDIUM','HIGH','CRITICAL')` | `NOT NULL` | `'MEDIUM'` | Matches `COMPLAINT_PRIORITY` |
| `status` | `ENUM('OPEN','UNDER_REVIEW','RESOLVED','REJECTED')` | `NOT NULL` | `'OPEN'` | Matches `COMPLAINT_STATUS` |
| `admin_notes` | `TEXT` | `NULL` | `NULL` | Latest Admin resolution note |
| `submitted_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Ticket creation timestamp |
| `updated_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Last Admin update timestamp |

---

#### 3.28 `complaint_history`
- **Purpose:** Tracks every status change and Admin/user note added to a complaint (`complaints.js` `history[]`).
- **Primary Key:** `id`
- **Foreign Keys:**
  - `complaint_id` → `complaints(id)` (`ON DELETE CASCADE`)
  - `updated_by_user_id` → `users(id)` (`ON DELETE SET NULL`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `complaint_id` | `BIGINT` | `NOT NULL` | — | **FK** → `complaints(id)` |
| `status` | `ENUM('OPEN','UNDER_REVIEW','RESOLVED','REJECTED')` | `NOT NULL` | — | Status at this event |
| `updated_by_user_id` | `BIGINT` | `NULL` | `NULL` | **FK** → `users(id)` |
| `updated_by_label` | `VARCHAR(150)` | `NOT NULL` | — | e.g., `Admin Supervisor` or `Alex Johnson (Candidate)` |
| `note` | `TEXT` | `NULL` | `NULL` | Audit comment |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Event timestamp |

---

#### 3.29 `notifications`
- **Purpose:** Stores user-targeted in-app notifications (`Notification.jsx` / `notifications.js`).
- **Primary Key:** `id`
- **Foreign Keys:** `user_id` → `users(id)` (`ON DELETE CASCADE`)

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Notes |
|---|---|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | `NOT NULL` | — | **PK** |
| `user_id` | `BIGINT` | `NOT NULL` | — | **FK** → `users(id)` |
| `title` | `VARCHAR(200)` | `NOT NULL` | — | Notification headline |
| `message` | `TEXT` | `NOT NULL` | — | Notification body |
| `notification_type` | `ENUM('INFO','SUCCESS','WARNING','ERROR')` | `NOT NULL` | `'INFO'` | Visual alert style |
| `action_link` | `VARCHAR(255)` | `NULL` | `NULL` | Frontend route path (e.g., `/candidate/referral-tracking`) |
| `is_read` | `BOOLEAN` | `NOT NULL` | `FALSE` | Read/unread flag |
| `created_at` | `DATETIME` | `NOT NULL` | `CURRENT_TIMESTAMP` | Creation timestamp |

---

## 4. Primary and Foreign Key Relationships Summary

| Relationship | Type | Description |
|---|---|---|
| `roles` → `users` | One-to-Many | Each user belongs to exactly one of the three roles (`CANDIDATE`, `REFERRER`, `ADMIN`). |
| `users` ↔ `candidate_profiles` | One-to-One | Candidate users have one extended profile record. |
| `candidate_profiles` → `candidate_skills` | One-to-Many | A candidate profile owns zero or more normalized skill tags. |
| `users` ↔ `referrer_profiles` | One-to-One | Referrer users have one verification & company affiliation profile. |
| `referrer_profiles` → `referrer_verification_logs` | One-to-Many | Each referrer profile has an ordered audit history of verification events. |
| `users` (Referrer) → `jobs` | One-to-Many | Verified referrers publish and manage multiple job openings. |
| `assessments` → `jobs` | One-to-Many | One assessment template can be assigned to one or more job vacancies. |
| `jobs` → `job_skills`, `job_qualifications`, `job_required_certificates` | One-to-Many | Each job specifies multiple skills, qualifications, and expected certificates. |
| `jobs` & `users` (Candidate) → `job_applications` | Many-to-One (Unique Pair) | Candidates apply to jobs; `(job_id, candidate_id)` uniqueness prevents duplicates. |
| `job_applications` ↔ `referral_requests` | One-to-One | Each job application has one referral request/decision lifecycle record. |
| `job_applications` → `application_status_history` | One-to-Many | Maintains chronological progress across the 9 referral milestones. |
| `users` (Candidate) → `certificates` | One-to-Many | Candidates upload multiple external course certificates. |
| `certificates` → `certificate_verification_history` | One-to-Many | Every referrer audit action on a certificate is logged chronologically. |
| `assessments` → `assessment_questions` → `assessment_question_options` | One-to-Many | Assessments contain ordered MCQ questions; each question has multiple options. |
| `assessments` & `users` & `job_applications` → `assessment_attempts` | One-to-Many | Candidates record timed attempts and scores against an assessment. |
| `assessment_attempts` → `assessment_attempt_answers` | One-to-Many | Each attempt records the selected option per question. |
| `job_applications` → `mock_interview_sessions` → `mock_interview_responses` | One-to-Many | Candidates take mock interviews and store per-question responses. |
| `mock_interview_sessions` ↔ `mock_interview_reports` | One-to-One | Completed sessions produce one AI evaluation report. |
| `mock_interview_reports` → `mock_interview_report_points` | One-to-Many | Reports store normalized strengths and improvement points. |
| `referral_requests` → `payments` | One-to-Many | Approved referral requests accept simulated payment attempts (preventing duplicate successful payments in service logic). |
| `users` → `complaints` → `complaint_history` | One-to-Many | Users file support tickets; Admin/user updates are tracked in complaint history. |
| `users` → `notifications` | One-to-Many | Users receive system notifications tied to workflow events. |

---

## 5. Entity Relationship Diagram

```mermaid
erDiagram
    ROLES ||--o{ USERS : assigns
    USERS ||--o| CANDIDATE_PROFILES : "has (candidate)"
    CANDIDATE_PROFILES ||--o{ CANDIDATE_SKILLS : lists
    USERS ||--o| REFERRER_PROFILES : "has (referrer)"
    REFERRER_PROFILES ||--o{ REFERRER_VERIFICATION_LOGS : audits

    USERS ||--o{ JOBS : "publishes (referrer)"
    ASSESSMENTS ||--o{ JOBS : "assigned to"
    JOBS ||--o{ JOB_SKILLS : requires
    JOBS ||--o{ JOB_QUALIFICATIONS : requires
    JOBS ||--o{ JOB_REQUIRED_CERTIFICATES : expects

    USERS ||--o{ CERTIFICATES : "uploads (candidate)"
    CERTIFICATES ||--o{ CERTIFICATE_VERIFICATION_HISTORY : audits

    USERS ||--o{ ASSESSMENTS : "creates (referrer)"
    ASSESSMENTS ||--o{ ASSESSMENT_QUESTIONS : contains
    ASSESSMENT_QUESTIONS ||--o{ ASSESSMENT_QUESTION_OPTIONS : offers
    ASSESSMENTS ||--o{ ASSESSMENT_ATTEMPTS : "taken in"
    USERS ||--o{ ASSESSMENT_ATTEMPTS : "submits (candidate)"
    ASSESSMENT_ATTEMPTS ||--o{ ASSESSMENT_ATTEMPT_ANSWERS : records

    JOBS ||--o{ JOB_APPLICATIONS : receives
    USERS ||--o{ JOB_APPLICATIONS : "applies (candidate)"
    JOB_APPLICATIONS ||--o{ APPLICATION_STATUS_HISTORY : tracks
    JOB_APPLICATIONS ||--|| REFERRAL_REQUESTS : initiates
    REFERRAL_REQUESTS ||--o{ PAYMENTS : settles

    JOB_APPLICATIONS ||--o{ MOCK_INTERVIEW_SESSIONS : conducts
    JOBS ||--o{ MOCK_INTERVIEW_QUESTIONS : defines
    MOCK_INTERVIEW_SESSIONS ||--o{ MOCK_INTERVIEW_RESPONSES : captures
    MOCK_INTERVIEW_QUESTIONS ||--o{ MOCK_INTERVIEW_RESPONSES : answers
    MOCK_INTERVIEW_SESSIONS ||--|| MOCK_INTERVIEW_REPORTS : produces
    MOCK_INTERVIEW_REPORTS ||--o{ MOCK_INTERVIEW_REPORT_POINTS : details

    USERS ||--o{ COMPLAINTS : files
    COMPLAINTS ||--o{ COMPLAINT_HISTORY : logs
    USERS ||--o{ NOTIFICATIONS : receives

    ROLES {
        bigint id PK
        enum name UK
    }

    USERS {
        bigint id PK
        bigint role_id FK
        varchar full_name
        varchar email UK
        varchar password_hash
        enum status
        bigint deactivated_by FK
    }

    CANDIDATE_PROFILES {
        bigint id PK
        bigint user_id UK,FK
        varchar professional_title
        varchar education
        int experience_years
        varchar resume_file_name
    }

    CANDIDATE_SKILLS {
        bigint id PK
        bigint candidate_profile_id FK
        varchar skill_name
    }

    REFERRER_PROFILES {
        bigint id PK
        bigint user_id UK,FK
        enum referrer_category
        varchar company_name
        varchar designation
        enum verification_status
        bigint verified_by_user_id FK
        varchar proof_file_name
    }

    REFERRER_VERIFICATION_LOGS {
        bigint id PK
        bigint referrer_profile_id FK
        enum action
        text reason
        bigint performed_by_user_id FK
    }

    JOBS {
        bigint id PK
        bigint referrer_id FK
        bigint assessment_id FK
        varchar title
        varchar company
        decimal referral_fee
        enum status
    }

    JOB_SKILLS {
        bigint id PK
        bigint job_id FK
        varchar skill_name
    }

    JOB_QUALIFICATIONS {
        bigint id PK
        bigint job_id FK
        text qualification_text
    }

    JOB_REQUIRED_CERTIFICATES {
        bigint id PK
        bigint job_id FK
        varchar certificate_name
    }

    CERTIFICATES {
        bigint id PK
        bigint candidate_id FK
        varchar certificate_name
        varchar credential_code
        enum verification_status
        bigint verified_by_user_id FK
    }

    CERTIFICATE_VERIFICATION_HISTORY {
        bigint id PK
        bigint certificate_id FK
        enum status
        bigint reviewed_by_user_id FK
    }

    ASSESSMENTS {
        bigint id PK
        bigint created_by_user_id FK
        varchar title
        int duration_minutes
        decimal passing_percentage
        int max_attempts
    }

    ASSESSMENT_QUESTIONS {
        bigint id PK
        bigint assessment_id FK
        text question_text
        int question_order
    }

    ASSESSMENT_QUESTION_OPTIONS {
        bigint id PK
        bigint question_id FK
        varchar option_text
        boolean is_correct
    }

    ASSESSMENT_ATTEMPTS {
        bigint id PK
        bigint assessment_id FK
        bigint candidate_id FK
        bigint application_id FK
        int attempt_number
        decimal score_percentage
        boolean passed
    }

    ASSESSMENT_ATTEMPT_ANSWERS {
        bigint id PK
        bigint attempt_id FK
        bigint question_id FK
        bigint selected_option_id FK
        boolean is_correct
    }

    JOB_APPLICATIONS {
        bigint id PK
        bigint job_id FK
        bigint candidate_id FK
        bigint referrer_id FK
        enum current_status
        enum assessment_status
        enum interview_status
    }

    REFERRAL_REQUESTS {
        bigint id PK
        bigint application_id UK,FK
        decimal referral_fee_amount
        enum decision_status
        bigint decided_by_user_id FK
        enum payment_status
        boolean internal_portal_submitted
    }

    APPLICATION_STATUS_HISTORY {
        bigint id PK
        bigint application_id FK
        enum stage_status
        boolean is_completed
        bigint changed_by_user_id FK
    }

    MOCK_INTERVIEW_QUESTIONS {
        bigint id PK
        bigint job_id FK
        text question_text
        varchar focus_area
    }

    MOCK_INTERVIEW_SESSIONS {
        bigint id PK
        bigint application_id FK
        bigint job_id FK
        bigint candidate_id FK
        enum response_mode
        enum status
    }

    MOCK_INTERVIEW_RESPONSES {
        bigint id PK
        bigint session_id FK
        bigint question_id FK
        text text_answer
        varchar video_file_url
    }

    MOCK_INTERVIEW_REPORTS {
        bigint id PK
        bigint session_id UK,FK
        decimal overall_score
        decimal technical_knowledge_score
        decimal communication_clarity_score
    }

    MOCK_INTERVIEW_REPORT_POINTS {
        bigint id PK
        bigint report_id FK
        enum point_type
        text content
    }

    PAYMENTS {
        bigint id PK
        bigint referral_request_id FK
        bigint application_id FK
        bigint candidate_id FK
        bigint referrer_id FK
        varchar transaction_reference UK
        decimal amount
        enum status
        boolean is_simulated
    }

    COMPLAINTS {
        bigint id PK
        bigint submitted_by_user_id FK
        varchar category
        enum priority
        enum status
    }

    COMPLAINT_HISTORY {
        bigint id PK
        bigint complaint_id FK
        enum status
        bigint updated_by_user_id FK
    }

    NOTIFICATIONS {
        bigint id PK
        bigint user_id FK
        varchar title
        enum notification_type
        boolean is_read
    }
```

---

## 6. Business Rules & Schema Enforcement

| # | Platform Business Rule | Database & Backend Enforcement Mechanism |
|---|---|---|
| **1** | Exactly three main user roles: Candidate, Referrer, and Admin. | `roles.name` `ENUM('CANDIDATE','REFERRER','ADMIN')` with unique constraint and `NOT NULL` `users.role_id` FK. |
| **2** | Referrers register with `Pending Verification` and lack privileged access until verified by Admin. | `referrer_profiles.verification_status` defaults to `'PENDING_VERIFICATION'`; role-restricted endpoints check `verification_status = 'APPROVED'`. |
| **3** | Referrer verification supports `Approved`, `Rejected`, `Additional Information Required`, and `Revoked`. | Supported directly by `referrer_profiles.verification_status` and `referrer_verification_logs.action` `ENUM` values. |
| **4** | Only verified referrers can publish jobs and manage referral decisions. | `jobs.referrer_id` and `referral_requests.decided_by_user_id` reference `users(id)`, guarded in backend services by verifying `referrer_profiles.verification_status = 'APPROVED'`. |
| **5** | Candidates can apply for available jobs without duplicating applications. | `job_applications` references `jobs(id)` and `users(id)` with `UNIQUE (job_id, candidate_id)` and checks `jobs.status = 'ACTIVE'`. |
| **6** | Certificate verification is managed by the relevant referrer. | `certificates.verified_by_user_id` stores the reviewing referrer's `users.id`, and every review appends a row to `certificate_verification_history`. |
| **7** | Candidates must pass the required technical assessment before proceeding to the mock interview. | `job_applications.assessment_status` tracks `'PASSED'` (backed by `assessment_attempts.passed = TRUE`); creating a `mock_interview_sessions` row requires `assessment_status = 'PASSED'`. |
| **8** | Mock interview evaluation is AI-assisted and does not replace the referrer's decision. | `mock_interview_reports` is read-only decision support linked to the interview session; final approval rests in `referral_requests.decision_status` set by `decided_by_user_id`. |
| **9** | Referrers manually approve or reject referral requests. | `referral_requests` captures `decision_status` (`'APPROVED'` / `'REJECTED'`), `decided_by_user_id`, `decided_at`, `referrer_feedback`, and `rejection_reason`. |
| **10** | Candidates can pay only after referral approval. | `referral_requests.payment_status` initializes as `'NOT_ELIGIBLE'` and transitions to `'PENDING'` only when `decision_status = 'APPROVED'`; `payments` creation checks this precondition. |
| **11** | Payment success must be recorded before a referrer can mark a referral as submitted. | `referral_requests.internal_portal_submitted` can only become `TRUE` when `referral_requests.payment_status = 'PAID'` and a matching `payments.status = 'SUCCESSFUL'` row exists. |
| **12** | Referral and application progress must maintain a history of status changes. | `application_status_history` stores every stage transition chronologically alongside `changed_by_user_id` and `changed_at`. |
| **13** | Payment data must clearly represent simulated transactions without assuming a real gateway. | `payments.is_simulated` defaults to `TRUE`, storing simulated `transaction_reference`, `transaction_hash`, masked `card_last4`, and `receipt_number`. |

---

## 7. Indexes and Constraints

### Key Indexes for Search & Filtering Performance

| Table | Index Name | Column(s) | Purpose |
|---|---|---|---|
| `users` | `idx_users_role_status` | `(role_id, status)` | Admin User Management filtering by role and active/deactivated state |
| `referrer_profiles` | `idx_referrer_verification_status` | `(verification_status)` | Admin verification queue (`Pending Verification` counts & filters) |
| `referrer_profiles` | `idx_referrer_company` | `(company_name)` | Search referrers by company |
| `referrer_verification_logs` | `idx_verif_logs_profile_date` | `(referrer_profile_id, created_at)` | Chronological Admin verification audit retrieval |
| `jobs` | `idx_jobs_status_company` | `(status, company)` | Candidate `BrowseJobs` active vacancy filtering by company |
| `jobs` | `idx_jobs_referrer_status` | `(referrer_id, status)` | Referrer `ManageJobs` and dashboard vacancy queries |
| `jobs` | `idx_jobs_workplace_created` | `(workplace_type, created_at)` | Filtering and newest-first sorting on `BrowseJobs` |
| `job_skills` | `idx_job_skills_name` | `(skill_name)` | Searching vacancies by required technical skill |
| `job_applications` | `idx_app_candidate_status` | `(candidate_id, current_status)` | Candidate `MyApplications` and `ReferralTracking` |
| `job_applications` | `idx_app_referrer_status` | `(referrer_id, current_status)` | Referrer `CandidateApplications` & `ReferralRequests` |
| `application_status_history` | `idx_app_history_app_date` | `(application_id, changed_at)` | Ordered 9-stage timeline reconstruction |
| `certificates` | `idx_cert_candidate_status` | `(candidate_id, verification_status)` | Candidate `MyCertificates` & Referrer `CertificateVerification` queues |
| `assessment_attempts` | `idx_attempts_candidate_asm` | `(candidate_id, assessment_id, submitted_at)` | Candidate attempt history & `max_attempts` enforcement |
| `mock_interview_sessions` | `idx_interview_cand_job` | `(candidate_id, job_id)` | Candidate `InterviewReport` & Referrer `ManageInterviews` lookup |
| `payments` | `idx_payments_candidate_status` | `(candidate_id, status, paid_at)` | Candidate `Payments` receipt history |
| `payments` | `idx_payments_status_paid` | `(status, paid_at)` | Admin `ManagePayments` revenue charts & filtering |
| `complaints` | `idx_complaints_status_priority` | `(status, priority, submitted_at)` | Admin `Complaints` triage queue |
| `notifications` | `idx_notifications_user_read` | `(user_id, is_read, created_at)` | Unread bell counter and dropdown feed per user |

---

## 8. Frontend-to-Database Mapping

| Frontend Module / Feature | Primary React Page(s) | Required Database Tables |
|---|---|---|
| **Login, Registration, Forgot Password, Referrer Portal** | `Login.jsx`, `Register.jsx`, `ReferrerPortal.jsx`, `ForgotPassword.jsx` | `roles`, `users`, `candidate_profiles`, `candidate_skills`, `referrer_profiles`, `referrer_verification_logs` |
| **Candidate Profile & Resume** | `CandidateProfile.jsx` | `users`, `candidate_profiles`, `candidate_skills` |
| **Browse Jobs & Job Details** | `BrowseJobs.jsx`, `JobDetails.jsx` | `jobs`, `job_skills`, `job_qualifications`, `job_required_certificates`, `assessments`, `users`, `referrer_profiles` |
| **Apply for Referral & My Applications** | `BrowseJobs.jsx`, `JobDetails.jsx`, `MyApplications.jsx` | `job_applications`, `referral_requests`, `application_status_history`, `notifications` |
| **External Course Certificates** | `MyCertificates.jsx` | `certificates`, `certificate_verification_history` |
| **Technical MCQ Assessment** | `TechnicalAssessment.jsx` | `assessments`, `assessment_questions`, `assessment_question_options`, `assessment_attempts`, `assessment_attempt_answers`, `job_applications` |
| **AI Mock Interview & Report** | `MockInterview.jsx`, `InterviewReport.jsx` | `mock_interview_questions`, `mock_interview_sessions`, `mock_interview_responses`, `mock_interview_reports`, `mock_interview_report_points`, `job_applications` |
| **Referral Progress Tracking** | `ReferralTracking.jsx` | `job_applications`, `referral_requests`, `application_status_history` |
| **Simulated Referral Fee Payments** | `Payments.jsx` | `payments`, `referral_requests`, `job_applications`, `application_status_history`, `notifications` |
| **Referrer Profile & Employment Proof** | `ReferrerProfile.jsx` | `users`, `referrer_profiles` |
| **Referrer Vacancy Management** | `ManageJobs.jsx`, `CreateJob.jsx` | `jobs`, `job_skills`, `job_qualifications`, `job_required_certificates`, `assessments` |
| **Referrer Certificate Verification** | `CertificateVerification.jsx` | `certificates`, `certificate_verification_history`, `job_applications`, `application_status_history`, `notifications` |
| **Referrer Assessment Management** | `ManageAssessments.jsx`, `CreateAssessment.jsx` | `assessments`, `assessment_questions`, `assessment_question_options` |
| **Referrer Candidate & Interview Review** | `CandidateApplications.jsx`, `ManageInterviews.jsx` | `job_applications`, `certificates`, `assessment_attempts`, `mock_interview_sessions`, `mock_interview_reports`, `mock_interview_report_points` |
| **Referrer Final Referral Decisions & Submission** | `ReferralRequests.jsx` | `referral_requests`, `job_applications`, `application_status_history`, `payments`, `notifications` |
| **Admin User & Referrer Governance** | `ManageUsers.jsx`, `VerifyReferrers.jsx`, `AdminProfile.jsx` | `users`, `roles`, `referrer_profiles`, `referrer_verification_logs`, `candidate_profiles` |
| **Admin Vacancy, Payment, Analytics & Complaints** | `ManageVacancies.jsx`, `ManagePayments.jsx`, `Reports.jsx`, `Complaints.jsx` | `jobs`, `payments`, `complaints`, `complaint_history`, `notifications`, `job_applications`, `referral_requests` |

---

## 9. Design Decisions and Assumptions

### Key Design Decisions
1. **Duplicate Application Prevention:** Enforced at the schema level with `UNIQUE (job_id, candidate_id)` on `job_applications`, matching `applyForJob` in `AppContext.jsx`.
2. **Role Association:** Each user links to one canonical row in `roles` via `users.role_id` (`CANDIDATE`, `REFERRER`, `ADMIN`), keeping role membership single-valued and strictly constrained.
3. **Referrer Verification Audit Trail:** Current status is stored in `referrer_profiles.verification_status` for fast authorization checks, while every status transition (including initial system registration and Admin decisions) appends an immutable row to `referrer_verification_logs`.
4. **Assessment Attempt Tracking:** Multiple attempts per candidate and assessment are tracked via `assessment_attempts.attempt_number` with `UNIQUE (assessment_id, candidate_id, attempt_number)` and detailed per-question responses in `assessment_attempt_answers`, enabling `max_attempts` enforcement (`maxAttempts` in `CreateAssessment.jsx`).
5. **Certificate Verification History:** `certificates` holds the current status and metadata, while `certificate_verification_history` maintains all prior reviewer actions (`Approve`, `Reject`, `Additional Information Required`) so re-uploads never erase audit records.
6. **Referral Status History:** Rather than storing mutable JSON arrays, `application_status_history` stores each of the 9 canonical milestones as timestamped relational rows linked to `job_applications`.
7. **Payments Linked to Referral Requests:** `payments` links directly to `referral_requests.id` (and `application_id` for fast reporting), keeping simulated fee settlement tied to the referrer approval lifecycle.
8. **File Metadata Over BLOBs:** Uploaded resumes (`candidate_profiles`), employment proofs (`referrer_profiles`), certificate files (`certificates`), and mock interview recordings (`mock_interview_responses`) store file metadata (`file_name`, `file_type`, `file_size_bytes`) and storage references (`file_url`) rather than large `BLOB` columns inside MySQL.
9. **Deactivation & Vacancy Closure Behavior:**
   - **User Deactivation:** `users.status = 'DEACTIVATED'` blocks login and API access while preserving historical applications, certificates, payments, and verification logs (`ON DELETE RESTRICT` on business-critical foreign keys).
   - **Job Closure / Admin Removal:** `jobs.status = 'CLOSED'` or `'REMOVED'` hides the listing from public candidate browsing while retaining existing `job_applications`, `referral_requests`, and `payments` for audit and candidate tracking integrity.

### Assumptions Requiring Confirmation
1. **Single vs. Multiple Successful Payments per Application:** Currently `payments` allows multiple rows per `referral_request_id` so failed/pending simulated attempts (as seen in `payments.js` e.g. `Failed`, `Pending`) can coexist with a retry; service logic will enforce at most **one** `SUCCESSFUL` payment per `referral_request_id`. Confirm if that retry model is desired.
2. **Application Link on Certificates:** In the existing frontend (`MyCertificates.jsx`), certificates belong globally to a `candidateId` rather than being uploaded separately per job application, and referrer certificate approval syncs across the candidate's active applications. The schema mirrors this (`certificates.candidate_id`). Confirm if certificates should remain candidate-wide or become per-application in the backend.
3. **Mock Interview Retakes:** `InterviewReport.jsx` includes a "Retake Interview" button, so `mock_interview_sessions` allows multiple sessions per `(application_id, candidate_id)` rather than enforcing a 1-to-1 unique constraint, using the latest evaluated session score on `job_applications`. Confirm if retakes should remain unlimited or capped.
4. **Requisition / Internal Reference Code:** Added optional `internal_reference_code` on `referral_requests` to support referrers recording an internal company referral tracking ID when marking a referral as submitted (`ReferralRequests.jsx`), even though the current frontend modal only updates the status timestamp.
