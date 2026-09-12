package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.User;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    @Query("select u from User u where u.googleId = :googleId or u.email = :email")
    Optional<User> findByGoogleIdOrEmail(@Param("googleId") String googleId, @Param("email") String email);
}
