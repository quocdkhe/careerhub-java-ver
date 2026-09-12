package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.Company;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, UUID> {

    boolean existsByTaxCode(String taxCode);
}
