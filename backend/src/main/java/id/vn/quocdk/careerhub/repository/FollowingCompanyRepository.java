package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.FollowingCompany;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FollowingCompanyRepository
        extends JpaRepository<FollowingCompany, FollowingCompany.FollowingCompanyId> {

    @Query("SELECT fc.id.companyId FROM FollowingCompany fc WHERE fc.id.userId = :userId AND fc.id.companyId IN :companyIds")
    List<UUID> findLikedCompanyIds(@Param("userId") UUID userId, @Param("companyIds") List<UUID> companyIds);
}
