package id.vn.quocdk.careerhub.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Equivalent to Job.cs (JobHunter.Domain.Entities) in the old .NET backend.
 */
@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "jobs")
public class Job extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branch_id")
    private CompanyBranch branch;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subcategory_id")
    private JobSubcategory subcategory;

    @Column(columnDefinition = "TEXT")
    private String title;

    @Column(columnDefinition = "TEXT")
    private String responsibilities;

    @Column(columnDefinition = "TEXT")
    private String requirements;

    @Column(columnDefinition = "TEXT")
    private String benefits;

    @Column(name = "work_type", length = 50)
    private String workType;

    @Column(name = "expired_at")
    private Instant expiredAt;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private String tags;

    @Column(unique = true, columnDefinition = "TEXT")
    private String slug;

    @Column(name = "experience_requirement", columnDefinition = "TEXT")
    private String experienceRequirement;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "parsed_jd", columnDefinition = "jsonb")
    private String parsedJd;

    @Column(name = "jd_embedding", columnDefinition = "vector", insertable = false, updatable = false)
    private String jdEmbedding;

    @Column(columnDefinition = "TEXT")
    private String currency;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private String education;

    @Column(name = "is_negotiable", nullable = false)
    @Builder.Default
    private boolean isNegotiable = false;

    @Column(name = "salary_max", precision = 18, scale = 2)
    private BigDecimal salaryMax;

    @Column(name = "salary_min", precision = 18, scale = 2)
    private BigDecimal salaryMin;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "score_weights", columnDefinition = "jsonb")
    private String scoreWeights;
}
