package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.Company;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CompanyRepository extends JpaRepository<Company, UUID> {

    boolean existsByTaxCode(String taxCode);

    Optional<Company> findBySlugAndStatusTrue(String slug);

    @Query("""
            SELECT c, COUNT(j.id)
            FROM Company c
            LEFT JOIN Job j ON j.company.id = c.id AND (j.expiredAt IS NULL OR j.expiredAt > :now)
            WHERE c.status = true
            GROUP BY c
            ORDER BY COUNT(j.id) DESC
            """)
    List<Object[]> findTopCompanies(@Param("now") Instant now, Pageable pageable);

    @Query("""
            SELECT c FROM Company c
            WHERE c.status = true
              AND (:search IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')))
            ORDER BY c.name ASC
            """)
    Page<Company> findApprovedCompanies(@Param("search") String search, Pageable pageable);
}
