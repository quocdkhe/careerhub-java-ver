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
 * Equivalent to JobCategory.cs (JobHunter.Domain.Entities) in the old .NET backend.
 */
@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "job_categories")
public class JobCategory extends BaseEntity {

    @Column(columnDefinition = "TEXT")
    private String name;

    @Column(unique = true, columnDefinition = "TEXT")
    private String slug;
}
