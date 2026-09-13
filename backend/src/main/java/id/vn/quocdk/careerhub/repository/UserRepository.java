package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.entity.UserRole;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    @Query("select u from User u where u.googleId = :googleId or u.email = :email")
    Optional<User> findByGoogleIdOrEmail(@Param("googleId") String googleId, @Param("email") String email);

    @Query("select u from User u where u.isDelete = false "
            + "and (cast(:search as string) is null "
            + "or lower(u.name) like lower(concat('%', cast(:search as string), '%')) "
            + "or lower(u.email) like lower(concat('%', cast(:search as string), '%')))")
    Page<User> search(@Param("search") String search, Pageable pageable);

    /**
     * Equivalent to AdminCompanyRepository.GetCompanyRegistrationUsers in the old .NET
     * backend — an HR user's company IS the "registration"; {@code status} filters on
     * {@code company.status} (null = no filter).
     */
    @Query("select u from User u where u.role = :role and u.company is not null "
            + "and (:status is null or u.company.status = :status) "
            + "order by u.company.createdAt desc")
    Page<User> findCompanyRegistrations(
            @Param("role") UserRole role, @Param("status") Boolean status, Pageable pageable);

    @Query("select u from User u where u.role = :role and u.company.id = :companyId")
    Optional<User> findByRoleAndCompanyId(@Param("role") UserRole role, @Param("companyId") UUID companyId);
}
