package com.skill2refer.config;

import com.skill2refer.entity.*;
import com.skill2refer.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final ReferrerProfileRepository referrerProfileRepository;
    private final ReferrerVerificationLogRepository verificationLogRepository;
    private final AssessmentRepository assessmentRepository;
    private final AssessmentAttemptRepository attemptRepository;
    private final JobRepository jobRepository;
    private final CertificateRepository certificateRepository;
    private final JobApplicationRepository applicationRepository;
    private final MockInterviewQuestionRepository interviewQuestionRepository;
    private final MockInterviewSessionRepository interviewSessionRepository;
    private final PaymentRepository paymentRepository;
    private final ComplaintRepository complaintRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    public DataInitializer(
        RoleRepository roleRepository,
        UserRepository userRepository,
        CandidateProfileRepository candidateProfileRepository,
        ReferrerProfileRepository referrerProfileRepository,
        ReferrerVerificationLogRepository verificationLogRepository,
        AssessmentRepository assessmentRepository,
        AssessmentAttemptRepository attemptRepository,
        JobRepository jobRepository,
        CertificateRepository certificateRepository,
        JobApplicationRepository applicationRepository,
        MockInterviewQuestionRepository interviewQuestionRepository,
        MockInterviewSessionRepository interviewSessionRepository,
        PaymentRepository paymentRepository,
        ComplaintRepository complaintRepository,
        NotificationRepository notificationRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.referrerProfileRepository = referrerProfileRepository;
        this.verificationLogRepository = verificationLogRepository;
        this.assessmentRepository = assessmentRepository;
        this.attemptRepository = attemptRepository;
        this.jobRepository = jobRepository;
        this.certificateRepository = certificateRepository;
        this.applicationRepository = applicationRepository;
        this.interviewQuestionRepository = interviewQuestionRepository;
        this.interviewSessionRepository = interviewSessionRepository;
        this.paymentRepository = paymentRepository;
        this.complaintRepository = complaintRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Role candidateRole = ensureRole(RoleName.CANDIDATE, "Job seeker applying for vetted referrals");
        Role referrerRole = ensureRole(RoleName.REFERRER, "Verified company employee or authorized referral partner");
        Role adminRole = ensureRole(RoleName.ADMIN, "Platform compliance, moderation, and verification administrator");

        if (!seedEnabled || userRepository.count() > 0) {
            return;
        }

        // 1. Seed Users & Profiles
        User alex = createUser(
            candidateRole,
            "Alex Johnson",
            "candidate@skill2refer.com",
            "password123",
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
            "Passionate frontend and full stack engineer with 3+ years experience building scalable web applications."
        );
        CandidateProfile alexProfile = new CandidateProfile();
        alexProfile.setUser(alex);
        alexProfile.setProfessionalTitle("Full Stack Software Engineer");
        alexProfile.setEducation("B.S. in Computer Science");
        alexProfile.setExperienceYears(3);
        alexProfile.setResumeFileName("alex-johnson-resume.pdf");
        alexProfile.setResumeFileUrl("https://example.com/resumes/alex-johnson.pdf");
        alexProfile.replaceSkills(List.of("React", "JavaScript", "Node.js", "Python", "AWS", "Docker"));
        candidateProfileRepository.save(alexProfile);

        User priya = createUser(
            candidateRole,
            "Priya Sharma",
            "priya.sharma@example.com",
            "password123",
            "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
            "Cloud-native backend engineer focused on Azure, microservices, and resilient distributed APIs."
        );
        CandidateProfile priyaProfile = new CandidateProfile();
        priyaProfile.setUser(priya);
        priyaProfile.setProfessionalTitle("Cloud Software Engineer");
        priyaProfile.setEducation("M.S. in Distributed Computing");
        priyaProfile.setExperienceYears(4);
        priyaProfile.replaceSkills(List.of("React", "Node.js", "Azure", "TypeScript", "PostgreSQL"));
        candidateProfileRepository.save(priyaProfile);

        User david = createUser(
            candidateRole,
            "David Kim",
            "david.kim@example.com",
            "password123",
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
            "DevOps and backend systems engineer."
        );
        CandidateProfile davidProfile = new CandidateProfile();
        davidProfile.setUser(david);
        davidProfile.setProfessionalTitle("DevOps & Platform Engineer");
        davidProfile.setEducation("B.S. in Software Engineering");
        davidProfile.setExperienceYears(4);
        davidProfile.replaceSkills(List.of("Python", "Go", "Kafka", "Docker", "Kubernetes"));
        candidateProfileRepository.save(davidProfile);

        User elena = createUser(
            candidateRole,
            "Elena Rostova",
            "elena.rostova@example.com",
            "password123",
            "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=200&q=80",
            "Mobile and full-stack software engineer."
        );
        CandidateProfile elenaProfile = new CandidateProfile();
        elenaProfile.setUser(elena);
        elenaProfile.setProfessionalTitle("Mobile Systems Engineer");
        elenaProfile.setEducation("M.S. in Computer Science");
        elenaProfile.setExperienceYears(5);
        elenaProfile.replaceSkills(List.of("React Native", "Flutter", "GraphQL", "TypeScript"));
        candidateProfileRepository.save(elenaProfile);

        User admin = createUser(
            adminRole,
            "Admin Supervisor",
            "admin@skill2refer.com",
            "admin123",
            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
            "Head of Trust, Verification & Compliance at Skill2Refer Platform."
        );

        User sarah = createUser(
            referrerRole,
            "Sarah Chen",
            "referrer@google.com",
            "password123",
            "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80",
            "Leading backend platform teams at Google. Passionate about referring high-caliber engineers who prove their grit."
        );
        ReferrerProfile sarahProfile = new ReferrerProfile();
        sarahProfile.setUser(sarah);
        sarahProfile.setReferrerCategory(ReferrerCategory.COMPANY_EMPLOYEE);
        sarahProfile.setCompanyName("Google");
        sarahProfile.setDesignation("Senior Staff Software Engineer");
        sarahProfile.setVerificationStatus(VerificationStatus.APPROVED);
        sarahProfile.setVerificationReason("Corporate employee badge and Google domain ownership verified.");
        sarahProfile.setVerifiedBy(admin);
        sarahProfile.setVerifiedAt(LocalDateTime.now().minusDays(20));
        sarahProfile.setProofFileName("google-employee-work-badge.pdf");
        sarahProfile.setProofFileUrl("https://example.com/proof/google-badge.pdf");
        referrerProfileRepository.save(sarahProfile);

        User marcus = createUser(
            referrerRole,
            "Marcus Brody",
            "marcus@talentpartners.io",
            "password123",
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
            "Official staffing and referral partner for Tier-1 technology companies across North America and APAC."
        );
        ReferrerProfile marcusProfile = new ReferrerProfile();
        marcusProfile.setUser(marcus);
        marcusProfile.setReferrerCategory(ReferrerCategory.AUTHORIZED_PARTNER);
        marcusProfile.setCompanyName("Apex Tech Talent Partners");
        marcusProfile.setDesignation("Managing Director & Authorized Referral Agent");
        marcusProfile.setVerificationStatus(VerificationStatus.PENDING_VERIFICATION);
        marcusProfile.setVerificationReason("Awaiting manual review of partner authorization paperwork.");
        marcusProfile.setProofFileName("apex-partner-authorization-agreement.pdf");
        marcusProfile.setProofFileUrl("https://example.com/proof/apex-agreement.pdf");
        referrerProfileRepository.save(marcusProfile);

        // Verification Logs
        ReferrerVerificationLog log1 = new ReferrerVerificationLog();
        log1.setReferrerProfile(sarahProfile);
        log1.setAction(VerificationStatus.APPROVED);
        log1.setReason("Verified corporate ID badge and active company directory match.");
        log1.setPerformedBy(admin);
        log1.setPerformedByName(admin.getFullName());
        log1.setProofSnapshotName(sarahProfile.getProofFileName());
        log1.setProofSnapshotUrl(sarahProfile.getProofFileUrl());
        verificationLogRepository.save(log1);

        ReferrerVerificationLog log2 = new ReferrerVerificationLog();
        log2.setReferrerProfile(marcusProfile);
        log2.setAction(VerificationStatus.PENDING_VERIFICATION);
        log2.setReason("Initial agency accreditation submission queued for compliance audit.");
        log2.setPerformedBy(marcus);
        log2.setPerformedByName(marcus.getFullName());
        log2.setProofSnapshotName(marcusProfile.getProofFileName());
        log2.setProofSnapshotUrl(marcusProfile.getProofFileUrl());
        verificationLogRepository.save(log2);

        // 2. Seed Assessments & Questions
        Assessment asm1 = createAssessment(
            sarah,
            "React Architecture & TypeScript Technical Assessment",
            "Evaluates your technical knowledge of React 18 concurrency, hook mechanics, TypeScript type gymnastics, and state optimization patterns.",
            List.of(
                q("Which React 18 hook allows you to defer re-rendering a non-urgent part of the UI to keep the input response fast?",
                    List.of("useDeferredValue", "useLayoutEffect", "useImperativeHandle", "useInsertionEffect"),
                    0, "useDeferredValue lets you defer updating a part of the UI during heavy re-renders, preventing UI stuttering."),
                q("In TypeScript, which utility type constructs a type with all properties of Type set to optional?",
                    List.of("Readonly<T>", "Record<K, T>", "Partial<T>", "Required<T>"),
                    2, "Partial<T> makes all properties in T optional by adding ? to each key."),
                q("What is the primary danger of mutating state directly instead of using setState / dispatch in React?",
                    List.of("It throws a syntax compile error in Babel",
                            "React cannot detect the state change, leading to missed renders and unpredictable side effects",
                            "It automatically converts numbers to strings",
                            "It disables JavaScript strict mode permanently"),
                    1, "React relies on shallow object reference comparison to trigger re-renders."),
                q("When should you use useMemo instead of standard computations in a React component?",
                    List.of("For every single primitive variable assignment in a component",
                            "Only when caching expensive calculations across re-renders or stabilizing object references passed as dependencies",
                            "To replace Redux or Context API completely",
                            "To run asynchronous fetch calls on render"),
                    1, "useMemo has memory overhead and should only be used when recalculating is computationally expensive."),
                q("In modern Web Performance (Core Web Vitals), which metric measures responsiveness to user interactions (clicks, key presses)?",
                    List.of("LCP (Largest Contentful Paint)", "CLS (Cumulative Layout Shift)",
                            "INP (Interaction to Next Paint)", "FCP (First Contentful Paint)"),
                    2, "INP (Interaction to Next Paint) replaced FID as the official Core Web Vital for user responsiveness.")
            )
        );

        Assessment asm2 = createAssessment(
            sarah,
            "Cloud & Full Stack Services Assessment",
            "Evaluates asynchronous Node.js execution, relational database indexing, and cloud REST microservice security.",
            List.of(
                q("In Node.js, in which phase of the Event Loop do setImmediate callbacks execute?",
                    List.of("Timers phase", "Poll phase", "Check phase", "Close callbacks phase"),
                    2, "setImmediate() callbacks run in the Check phase immediately after the Poll phase completes."),
                q("Which HTTP status code is most appropriate when an authenticated client attempts an action they do not have authorization/permissions to perform?",
                    List.of("401 Unauthorized", "403 Forbidden", "404 Not Found", "422 Unprocessable Entity"),
                    1, "403 Forbidden indicates that the server understands the client identity, but refuses authorization."),
                q("What is the main benefit of using a B-Tree index in a relational database like MySQL or PostgreSQL?",
                    List.of("It automatically deletes duplicate records",
                            "It enables logarithmic O(log N) lookup and range query performance on indexed columns",
                            "It compresses the database file to zero bytes",
                            "It prevents all network timeouts"),
                    1, "B-tree indices organize sorted values allowing rapid logarithmic equality and range lookups."),
                q("Which header should be included in HTTP responses to mitigate Clickjacking attacks in modern browsers?",
                    List.of("Content-Security-Policy with frame-ancestors", "Access-Control-Allow-Origin: *",
                            "X-Powered-By: Express", "Cache-Control: no-cache"),
                    0, "Content-Security-Policy with frame-ancestors directive specifies valid parents that may embed a page."),
                q("What is idempotency in the context of RESTful APIs?",
                    List.of("An endpoint that only accepts XML payloads",
                            "Making multiple identical requests has the same effect on the server state as making a single request",
                            "An API that runs on 100 different servers simultaneously",
                            "A request that never requires an authentication token"),
                    1, "Methods like GET, PUT, and DELETE are idempotent because repeating them yields identical server state.")
            )
        );

        Assessment asm3 = createAssessment(
            sarah,
            "Distributed Systems & Data Processing Assessment",
            "Evaluates distributed transactions, message queues (Kafka), and horizontal scalability principles.",
            List.of(
                q("According to the CAP theorem, in the presence of a network partition, a distributed system must choose between:",
                    List.of("Consistency and Availability", "Capacity and Performance", "Caching and Persistence", "Cryptography and Authentication"),
                    0, "Under network partitioning, systems can either guarantee consistent reads or remain available, but not both."),
                q("In Apache Kafka, what provides total message ordering guarantees?",
                    List.of("Across the entire cluster globally", "Within a specific partition of a topic",
                            "Across all consumer groups simultaneously", "Only when SSL is disabled"),
                    1, "Kafka guarantees strict message ordering only within a single partition."),
                q("What pattern is used to maintain data consistency across microservices without distributed two-phase locking?",
                    List.of("Saga Pattern", "Singleton Pattern", "Decorator Pattern", "Adapter Pattern"),
                    0, "The Saga pattern coordinates distributed transactions via local transactions and compensating actions."),
                q("What is a dead letter queue (DLQ) used for in message-driven systems?",
                    List.of("To archive messages that have been read successfully",
                            "To capture and isolate messages that cannot be processed successfully after retry limits",
                            "To speed up CPU processing on the message broker",
                            "To store encrypted passwords"),
                    1, "A DLQ holds failed messages for debugging and inspection without blocking normal queue processing."),
                q("Which caching strategy writes data directly to the cache and the primary datastore simultaneously?",
                    List.of("Cache-Aside (Lazy Loading)", "Write-Through", "Write-Behind (Write-Back)", "Refresh-Ahead"),
                    1, "Write-Through updates the cache and the database at the same time before returning success.")
            )
        );

        // 3. Seed Jobs
        Job job1 = createJob(
            sarah, asm1,
            "Senior Frontend Engineer (React & TypeScript)", "Google", "Mountain View, CA (Hybrid)",
            WorkplaceType.HYBRID, JobType.FULL_TIME, "Senior (4-7 years)",
            "4+ years of professional frontend software engineering experience.",
            "$165,000 - $210,000",
            "We are seeking an experienced Frontend Engineer to architect next-generation web applications. You will collaborate with cross-functional product and design teams to build scalable, high-performance UI systems in React, TypeScript, and modern state architectures.",
            "Technical depth, system design for frontend, problem-solving, and communication clarity.",
            new BigDecimal("150.00"), 3,
            List.of("React", "TypeScript", "Next.js", "State Management", "Web Performance"),
            List.of(
                "B.S. or M.S. in Computer Science or equivalent practical experience.",
                "4+ years building production-scale single page applications in React.",
                "Deep understanding of browser rendering pipelines, Web Vitals, and accessibility (a11y)."
            ),
            List.of("Meta Frontend Developer Professional Certificate", "AWS Certified Developer")
        );

        Job job2 = createJob(
            sarah, asm2,
            "Full Stack Cloud Engineer", "Microsoft", "Redmond, WA (Remote)",
            WorkplaceType.REMOTE, JobType.FULL_TIME, "Mid-Senior (3-5 years)",
            "3+ years full stack engineering experience.",
            "$140,000 - $185,000",
            "Join the Azure Developer Experience team to build developer tooling, microservices, and management consoles spanning React clients, Node.js services, and cloud serverless architectures.",
            "Full stack system design, async API handling, security, and cloud scalability.",
            new BigDecimal("120.00"), 2,
            List.of("React", "Node.js", "Azure", "TypeScript", "REST APIs", "PostgreSQL"),
            List.of(
                "3+ years full stack development experience with Node.js and modern JavaScript/TypeScript.",
                "Experience building microservices deployed to Azure, AWS, or GCP.",
                "Demonstrated expertise in relational database modeling and indexing."
            ),
            List.of("Microsoft Certified: Azure Developer Associate")
        );

        Job job3 = createJob(
            marcus, asm3,
            "Backend Platform Engineer (Python / Go)", "Stripe", "San Francisco, CA (Remote)",
            WorkplaceType.REMOTE, JobType.FULL_TIME, "Mid-Level (2-5 years)",
            "2+ years backend platform or infrastructure experience.",
            "$150,000 - $195,000",
            "Help build high-throughput financial infrastructure. You will design, develop, and maintain high-reliability APIs, transaction settlement engines, and data pipelines processing billions in payments daily.",
            "API design, fault tolerance, transaction safety, and algorithmic efficiency.",
            new BigDecimal("200.00"), 2,
            List.of("Python", "Go", "Distributed Systems", "Kafka", "PostgreSQL", "Docker"),
            List.of(
                "2+ years working with Python or Golang in distributed microservices environments.",
                "Understanding of ACID transactions, idempotency, and distributed consistency."
            ),
            List.of("AWS Certified Solutions Architect Associate")
        );

        Job job4 = createJob(
            sarah, asm1,
            "Mobile Engineer (React Native & Flutter)", "Uber", "Seattle, WA (Hybrid)",
            WorkplaceType.HYBRID, JobType.FULL_TIME, "Senior (4+ years)",
            "4+ years of mobile software engineering.",
            "$160,000 - $205,000",
            "Drive high-impact rider and driver mobile experiences. You will design modular mobile architectures with seamless animations, offline resilience, and real-time geolocation telemetry.",
            "Mobile performance, state machines, offline caching, and native bridging.",
            new BigDecimal("175.00"), 2,
            List.of("React Native", "Flutter", "Mobile Architecture", "iOS / Android Interop", "GraphQL"),
            List.of(
                "4+ years building consumer-facing iOS or Android applications in React Native or Flutter.",
                "Experience optimizing bundle sizes, startup time, and 60fps gesture rendering."
            ),
            List.of("Meta React Native Specialization")
        );

        // 4. Default Mock Interview Questions
        seedDefaultInterviewQuestions();

        // 5. Seed Certificates for Alex
        Certificate cert1 = new Certificate();
        cert1.setCandidate(alex);
        cert1.setCertificateName("Meta Frontend Developer Professional Certificate");
        cert1.setIssuer("Coursera / Meta");
        cert1.setIssueDate(LocalDate.of(2025, 11, 15));
        cert1.setCredentialCode("META-FE-994821");
        cert1.setVerificationUrl("https://coursera.org/verify/professional-cert/META-FE-994821");
        cert1.setFileName("meta-frontend-professional.pdf");
        cert1.setFileType("application/pdf");
        cert1.setVerificationStatus(VerificationStatus.APPROVED);
        cert1.setVerifiedBy(sarah);
        cert1.setVerifiedAt(LocalDateTime.now().minusDays(10));
        cert1.setReviewerNotes("Verified against Coursera credential registry.");
        certificateRepository.save(cert1);

        Certificate cert2 = new Certificate();
        cert2.setCandidate(alex);
        cert2.setCertificateName("AWS Certified Developer - Associate");
        cert2.setIssuer("Amazon Web Services");
        cert2.setIssueDate(LocalDate.of(2025, 8, 20));
        cert2.setCredentialCode("AWS-DEV-772190");
        cert2.setVerificationUrl("https://aws.amazon.com/verification/AWS-DEV-772190");
        cert2.setFileName("aws-certified-developer.png");
        cert2.setFileType("image/png");
        cert2.setVerificationStatus(VerificationStatus.PENDING_VERIFICATION);
        cert2.setReviewerNotes("Submitted for referrer verification.");
        certificateRepository.save(cert2);

        // 6. Seed Applications & Referral Requests & Interview Report & Payments
        // Alex app-01: Approved and awaiting simulated payment so candidate flow can be tested live!
        JobApplication appAlex1 = createSeedApplication(
            job1, alex, sarah,
            ApplicationStatus.APPROVED,
            CertificateSummaryStatus.VERIFIED,
            AssessmentStatus.PASSED, new BigDecimal("100.00"),
            InterviewStatus.COMPLETED, new BigDecimal("88.00"),
            ReferralDecisionStatus.APPROVED,
            PaymentEligibilityStatus.PENDING,
            false, null,
            "Strong React systems architecture understanding and clear communication."
        );

        AssessmentAttempt alexAttempt = new AssessmentAttempt();
        alexAttempt.setAssessment(asm1);
        alexAttempt.setCandidate(alex);
        alexAttempt.setApplication(appAlex1);
        alexAttempt.setAttemptNumber(1);
        alexAttempt.setTotalQuestions(5);
        alexAttempt.setCorrectCount(5);
        alexAttempt.setScorePercentage(new BigDecimal("100.00"));
        alexAttempt.setPassed(true);
        alexAttempt.setStartedAt(LocalDateTime.now().minusDays(5));
        alexAttempt.setSubmittedAt(LocalDateTime.now().minusDays(5));
        attemptRepository.save(alexAttempt);

        MockInterviewSession alexSession = new MockInterviewSession();
        alexSession.setApplication(appAlex1);
        alexSession.setJob(job1);
        alexSession.setCandidate(alex);
        alexSession.setResponseMode(InterviewResponseMode.TEXT);
        alexSession.setStatus(InterviewSessionStatus.COMPLETED);
        alexSession.setReferrerReviewStatus("Recommended");
        alexSession.setReferrerReviewNotes("Strong technical communication.");
        alexSession.setCompletedAt(LocalDateTime.now().minusDays(4));

        MockInterviewReport alexReport = new MockInterviewReport();
        alexReport.setSession(alexSession);
        alexReport.setOverallScore(new BigDecimal("88.00"));
        alexReport.setTechnicalKnowledgeScore(new BigDecimal("92.00"));
        alexReport.setAnswerRelevanceScore(new BigDecimal("90.00"));
        alexReport.setConceptUnderstandingScore(new BigDecimal("87.00"));
        alexReport.setProblemSolvingScore(new BigDecimal("85.00"));
        alexReport.setCommunicationClarityScore(new BigDecimal("86.00"));
        alexReport.setRecommendationSummary("Simulated AI Evaluation: Strong candidate readiness for Senior Frontend referral.");
        alexReport.setIsSimulated(true);
        addReportPoint(alexReport, ReportPointType.STRENGTH, "Clear explanation of React concurrency and rendering optimization.", 1);
        addReportPoint(alexReport, ReportPointType.STRENGTH, "Structured approach to state isolation and web vitals.", 2);
        addReportPoint(alexReport, ReportPointType.IMPROVEMENT, "Expand further on edge caching and bundle splitting trade-offs.", 1);
        alexSession.setReport(alexReport);
        interviewSessionRepository.save(alexSession);

        // Alex app-02: Under Referrer Review (assessment pending)
        createSeedApplication(
            job2, alex, sarah,
            ApplicationStatus.UNDER_REFERRER_REVIEW,
            CertificateSummaryStatus.VERIFIED,
            AssessmentStatus.PENDING, null,
            InterviewStatus.PENDING, null,
            ReferralDecisionStatus.PENDING,
            PaymentEligibilityStatus.NOT_ELIGIBLE,
            false, null,
            null
        );

        // Priya: Payment Successful & Referral Submitted (powers revenue KPI + payment history table)
        JobApplication appPriya = createSeedApplication(
            job2, priya, sarah,
            ApplicationStatus.REFERRAL_SUBMITTED,
            CertificateSummaryStatus.VERIFIED,
            AssessmentStatus.PASSED, new BigDecimal("90.00"),
            InterviewStatus.COMPLETED, new BigDecimal("86.00"),
            ReferralDecisionStatus.APPROVED,
            PaymentEligibilityStatus.PAID,
            true, "MSFT-REF-88241",
            "Approved for Microsoft Cloud referral."
        );
        createSeedPayment(
            appPriya, new BigDecimal("120.00"), "Credit Card (Simulated - Visa ****4242)", "4242",
            PaymentStatus.SUCCESSFUL, "TXN-948201", "tx_sim_948f20b39c4a", "RCPT-948201",
            "Standard referral processing fee (Simulated Sandbox)."
        );

        // Elena: Payment Successful & Payment Pending Verification (Uber)
        JobApplication appElena = createSeedApplication(
            job4, elena, sarah,
            ApplicationStatus.PAYMENT_SUCCESSFUL,
            CertificateSummaryStatus.VERIFIED,
            AssessmentStatus.PASSED, new BigDecimal("85.00"),
            InterviewStatus.COMPLETED, new BigDecimal("84.00"),
            ReferralDecisionStatus.APPROVED,
            PaymentEligibilityStatus.PAID,
            false, null,
            "Ready for internal Uber portal submission."
        );
        createSeedPayment(
            appElena, new BigDecimal("175.00"), "PayPal (Simulated)", "N/A",
            PaymentStatus.SUCCESSFUL, "TXN-827114", "tx_sim_827c11f44e1d", "RCPT-827114",
            "Expedited referral screening fee."
        );

        // David: Pending / Failed sandbox examples
        JobApplication appDavid = createSeedApplication(
            job3, david, marcus,
            ApplicationStatus.APPROVED,
            CertificateSummaryStatus.VERIFIED,
            AssessmentStatus.PASSED, new BigDecimal("80.00"),
            InterviewStatus.COMPLETED, new BigDecimal("81.00"),
            ReferralDecisionStatus.APPROVED,
            PaymentEligibilityStatus.PENDING,
            false, null,
            "Approved pending partner payment."
        );
        createSeedPayment(
            appDavid, new BigDecimal("200.00"), "Credit Card (Simulated - MC ****8812)", "8812",
            PaymentStatus.PENDING, "TXN-619003", "tx_sim_pending_61a9", "RCPT-619003",
            "Escrow hold pending confirmation."
        );

        // 7. Seed Complaints
        createSeedComplaint(
            alex, "candidate", "Referral Process",
            "Follow-up on certificate verification turnaround",
            "I uploaded my AWS Certified Developer certificate recently and wanted to check verification turnaround.",
            ComplaintPriority.MEDIUM, ComplaintStatus.OPEN,
            "Contacted referrer to expedite credential inspection."
        );
        createSeedComplaint(
            sarah, "referrer", "Platform Usability",
            "Requesting bulk certificate verification tool",
            "When reviewing multiple applicants for high-demand senior vacancies, batch verification would save time.",
            ComplaintPriority.LOW, ComplaintStatus.UNDER_REVIEW,
            "Feature request forwarded to the product roadmap."
        );
        createSeedComplaint(
            marcus, "referrer", "Referrer Verification",
            "Uploaded corporate authorization agreement status",
            "Inquiring regarding partner authorization agreement review timeline.",
            ComplaintPriority.HIGH, ComplaintStatus.RESOLVED,
            "Partner compliance team queued documentation for review."
        );

        // 8. Seed Notifications
        createNotification(alex, "Referral Approved for Google",
            "Sarah Chen approved your referral request for Senior Frontend Engineer (React & TypeScript). Complete simulated payment to proceed.",
            NotificationType.SUCCESS, "/candidate/payments");
        createNotification(sarah, "New Candidate Application",
            "Alex Johnson applied for Full Stack Cloud Engineer and passed credential intake.",
            NotificationType.INFO, "/referrer/applications");
        createNotification(admin, "Pending Referrer Verification",
            "Marcus Brody (Apex Tech Talent Partners) is awaiting verification approval.",
            NotificationType.WARNING, "/admin/verify-referrers");
    }

    private Role ensureRole(RoleName name, String description) {
        return roleRepository.findByName(name)
            .orElseGet(() -> roleRepository.save(new Role(name, description)));
    }

    private User createUser(Role role, String name, String email, String rawPassword, String avatar, String bio) {
        User u = new User();
        u.setRole(role);
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(rawPassword));
        u.setAvatarUrl(avatar);
        u.setBio(bio);
        u.setStatus(AccountStatus.ACTIVE);
        return userRepository.save(u);
    }

    private Assessment createAssessment(User creator, String title, String description, List<SeedQuestion> seedQuestions) {
        Assessment asm = new Assessment();
        asm.setCreatedBy(creator);
        asm.setTitle(title);
        asm.setDescription(description);
        asm.setDurationMinutes(15);
        asm.setTotalMarks(100);
        asm.setPassingPercentage(new BigDecimal("70.00"));
        asm.setMaxAttempts(2);
        asm.setIsActive(true);

        int qOrder = 1;
        for (SeedQuestion sq : seedQuestions) {
            AssessmentQuestion qEntity = new AssessmentQuestion();
            qEntity.setAssessment(asm);
            qEntity.setQuestionText(sq.question);
            qEntity.setExplanation(sq.explanation);
            qEntity.setMarks(20);
            qEntity.setQuestionOrder(qOrder++);

            List<AssessmentQuestionOption> opts = new ArrayList<>();
            for (int i = 0; i < sq.options.size(); i++) {
                AssessmentQuestionOption opt = new AssessmentQuestionOption();
                opt.setQuestion(qEntity);
                opt.setOptionText(sq.options.get(i));
                opt.setIsCorrect(i == sq.correctIndex);
                opt.setOptionOrder(i + 1);
                opts.add(opt);
            }
            qEntity.setOptions(opts);
            asm.getQuestions().add(qEntity);
        }
        return assessmentRepository.save(asm);
    }

    private Job createJob(
        User referrer, Assessment assessment, String title, String company, String location,
        WorkplaceType workplace, JobType jobType, String expLevel, String expReqs,
        String salary, String description, String interviewCriteria, BigDecimal fee, int openings,
        List<String> skills, List<String> qualifications, List<String> reqCerts
    ) {
        Job job = new Job();
        job.setReferrer(referrer);
        job.setAssessment(assessment);
        job.setTitle(title);
        job.setCompany(company);
        job.setLocation(location);
        job.setWorkplaceType(workplace);
        job.setJobType(jobType);
        job.setExperienceLevel(expLevel);
        job.setExperienceRequirements(expReqs);
        job.setSalaryRange(salary);
        job.setDescription(description);
        job.setInterviewCriteria(interviewCriteria);
        job.setReferralFee(fee);
        job.setOpeningsCount(openings);
        job.setStatus(JobStatus.ACTIVE);
        job.replaceSkills(skills);
        job.replaceQualifications(qualifications);
        job.replaceRequiredCertificates(reqCerts);
        return jobRepository.save(job);
    }

    private void seedDefaultInterviewQuestions() {
        List<String[]> defaults = List.of(
            new String[]{"Walk through the architecture of the most complex distributed or web system you have built recently.", "Architecture & System Design"},
            new String[]{"How do you diagnose and resolve critical performance or memory bottlenecks in production?", "Debugging & Performance"},
            new String[]{"Describe a time you had to make a difficult technical trade-off under tight delivery constraints.", "Technical Decision Making"},
            new String[]{"How do you design APIs and data models to stay secure, backwards-compatible, and testable?", "Security & Code Quality"},
            new String[]{"Why are you excited about this role, and how do your verified certifications reinforce your readiness?", "Role Alignment & Communication"}
        );
        int order = 1;
        for (String[] item : defaults) {
            MockInterviewQuestion q = new MockInterviewQuestion();
            q.setJob(null);
            q.setQuestionText(item[0]);
            q.setFocusArea(item[1]);
            q.setDisplayOrder(order++);
            q.setIsActive(true);
            interviewQuestionRepository.save(q);
        }
    }

    private JobApplication createSeedApplication(
        Job job, User candidate, User referrer,
        ApplicationStatus status, CertificateSummaryStatus certStatus,
        AssessmentStatus asmStatus, BigDecimal asmScore,
        InterviewStatus intStatus, BigDecimal intScore,
        ReferralDecisionStatus decisionStatus, PaymentEligibilityStatus payStatus,
        boolean submittedToPortal, String refCode, String feedback
    ) {
        JobApplication app = new JobApplication();
        app.setJob(job);
        app.setCandidate(candidate);
        app.setReferrer(referrer);
        app.setCurrentStatus(status);
        app.setCertificateStatus(certStatus);
        app.setAssessmentStatus(asmStatus);
        app.setAssessmentScore(asmScore);
        if (asmScore != null) app.setAssessmentCompletedAt(LocalDateTime.now().minusDays(5));
        app.setInterviewStatus(intStatus);
        app.setInterviewScore(intScore);
        if (intScore != null) app.setInterviewCompletedAt(LocalDateTime.now().minusDays(4));

        ReferralRequest req = new ReferralRequest();
        req.setApplication(app);
        req.setReferralFeeAmount(job.getReferralFee());
        req.setDecisionStatus(decisionStatus);
        if (decisionStatus != ReferralDecisionStatus.PENDING) {
            req.setDecidedBy(referrer);
            req.setDecidedAt(LocalDateTime.now().minusDays(3));
        }
        req.setReferrerFeedback(feedback);
        req.setPaymentStatus(payStatus);
        req.setInternalPortalSubmitted(submittedToPortal);
        req.setInternalReferenceCode(refCode);
        if (submittedToPortal) req.setSubmittedToPortalAt(LocalDateTime.now().minusDays(1));
        app.setReferralRequest(req);

        ApplicationStatusHistory h1 = new ApplicationStatusHistory();
        h1.setApplication(app);
        h1.setStageStatus(ApplicationStatus.REFERRAL_REQUESTED);
        h1.setDescription("Candidate applied and requested referral.");
        h1.setIsCompleted(true);
        h1.setChangedBy(candidate);
        app.getStatusHistory().add(h1);

        if (status != ApplicationStatus.REFERRAL_REQUESTED) {
            ApplicationStatusHistory h2 = new ApplicationStatusHistory();
            h2.setApplication(app);
            h2.setStageStatus(status);
            h2.setDescription("Stage updated to " + status.getLabel());
            h2.setIsCompleted(true);
            h2.setChangedBy(referrer);
            app.getStatusHistory().add(h2);
        }

        return applicationRepository.save(app);
    }

    private void addReportPoint(MockInterviewReport report, ReportPointType type, String content, int order) {
        MockInterviewReportPoint pt = new MockInterviewReportPoint();
        pt.setReport(report);
        pt.setPointType(type);
        pt.setContent(content);
        pt.setDisplayOrder(order);
        report.getPoints().add(pt);
    }

    private void createSeedPayment(
        JobApplication app, BigDecimal amount, String method, String last4,
        PaymentStatus status, String ref, String hash, String receipt, String notes
    ) {
        Payment p = new Payment();
        p.setApplication(app);
        p.setReferralRequest(app.getReferralRequest());
        p.setCandidate(app.getCandidate());
        p.setReferrer(app.getReferrer());
        p.setAmount(amount);
        p.setCurrency("USD");
        p.setPaymentMethod(method);
        p.setCardLast4(last4);
        p.setStatus(status);
        p.setIsSimulated(true);
        p.setTransactionReference(ref);
        p.setTransactionHash(hash);
        p.setReceiptNumber(receipt);
        p.setReceiptUrl("/api/candidate/payments");
        p.setNotes(notes);
        p.setPaidAt(LocalDateTime.now().minusDays(2));
        paymentRepository.save(p);
    }

    private void createSeedComplaint(
        User submitter, String role, String category, String subject, String description,
        ComplaintPriority priority, ComplaintStatus status, String adminNotes
    ) {
        Complaint c = new Complaint();
        c.setSubmittedBy(submitter);
        c.setSubmitterRole(role);
        c.setCategory(category);
        c.setSubject(subject);
        c.setDescription(description);
        c.setPriority(priority);
        c.setStatus(status);
        c.setAdminNotes(adminNotes);

        ComplaintHistory ch = new ComplaintHistory();
        ch.setComplaint(c);
        ch.setStatus(status);
        ch.setUpdatedBy(submitter);
        ch.setUpdatedByLabel(submitter.getFullName() + " (" + role + ")");
        ch.setNote("Ticket recorded in Skill2Refer support queue.");
        c.getHistory().add(ch);
        complaintRepository.save(c);
    }

    private void createNotification(User user, String title, String message, NotificationType type, String link) {
        Notification n = new Notification();
        n.setUser(user);
        n.setTitle(title);
        n.setMessage(message);
        n.setNotificationType(type);
        n.setActionLink(link);
        n.setIsRead(false);
        notificationRepository.save(n);
    }

    private SeedQuestion q(String question, List<String> options, int correctIndex, String explanation) {
        return new SeedQuestion(question, options, correctIndex, explanation);
    }

    private static final class SeedQuestion {
        final String question;
        final List<String> options;
        final int correctIndex;
        final String explanation;

        SeedQuestion(String question, List<String> options, int correctIndex, String explanation) {
            this.question = question;
            this.options = options;
            this.correctIndex = correctIndex;
            this.explanation = explanation;
        }
    }
}
