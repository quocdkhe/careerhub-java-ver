package id.vn.quocdk.careerhub.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

/**
 * Equivalent to Company.cs (JobHunter.Domain.Entities) in the old .NET backend.
 *
 * CompanyBranches are ported as {@link CompanyBranch} (see {@code company_id} FK there);
 * the Jobs/Users collections are still left out until those features are ported.
 */
@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "companies")
public class Company extends BaseEntity {

    private String name;

    @Column(name = "website_url")
    private String websiteUrl;

    @Column(name = "tax_code")
    private String taxCode;

    private String country;

    @Column(name = "company_type")
    private String companyType;

    /** false = pending admin approval, true = approved. */
    @Column(nullable = false)
    @lombok.Builder.Default
    private boolean status = false;

    @Column(name = "logo_url")
    private String logoUrl;

    @Column(name = "cover_photo_url")
    private String coverPhotoUrl;

    @Column(name = "erc_file_url")
    private String ercFileUrl;

    private String overview;

    private String benefits;

    @Column(name = "team_size")
    private String teamSize;

    @Column(unique = true)
    private String slug;

    /**
     * JSON-serialized {@code List<String>} of team photo URLs — equivalent to the .NET
     * side's {@code JsonDocument TeamPhotoUrls} (jsonb column), stored as plain text and
     * (de)serialized in {@code HrCompanyServiceImpl} to avoid a jsonb Hibernate type
     * dependency for a single column.
     */
    @Column(name = "team_photo_urls", columnDefinition = "TEXT")
    private String teamPhotoUrls;
}
