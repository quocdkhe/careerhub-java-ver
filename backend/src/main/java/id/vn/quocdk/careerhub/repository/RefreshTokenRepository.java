package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.RefreshToken;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, UUID> {

    Optional<RefreshToken> findByToken(String token);

    @Modifying
    @Query("update RefreshToken rt set rt.revokedAt = :revokedAt where rt.token = :token and rt.revokedAt is null")
    int revokeByToken(@Param("token") String token, @Param("revokedAt") Instant revokedAt);
}
