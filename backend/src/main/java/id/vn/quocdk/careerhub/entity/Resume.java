package id.vn.quocdk.careerhub.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Equivalent to Resume.cs (JobHunter.Domain.Entities) in the old .NET backend.
 */
@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "resumes")
public class Resume extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "file_url", columnDefinition = "TEXT")
    private String fileUrl;

    @Column(name = "is_public", nullable = false)
    private boolean isPublic;

    @Column(name = "resume_embedding", columnDefinition = "vector", insertable = false, updatable = false)
    private String resumeEmbedding;

    @Column(name = "file_name", columnDefinition = "TEXT")
    private String fileName;

    @Column(name = "cv_raw_text", columnDefinition = "TEXT")
    private String cvRawText;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "parsed_cv", columnDefinition = "jsonb")
    private String parsedCv;
}
