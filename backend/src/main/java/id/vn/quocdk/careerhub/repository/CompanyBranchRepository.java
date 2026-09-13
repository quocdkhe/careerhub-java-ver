package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.CompanyBranch;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyBranchRepository extends JpaRepository<CompanyBranch, UUID> {

    List<CompanyBranch> findByCompanyIdOrderByNameAsc(UUID companyId);

    Optional<CompanyBranch> findByIdAndCompanyId(UUID id, UUID companyId);
}
