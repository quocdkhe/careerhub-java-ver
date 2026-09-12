package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.request.RegisterRequest;
import id.vn.quocdk.careerhub.dto.response.CurrentUserResponse;
import id.vn.quocdk.careerhub.dto.response.UserResponse;
import java.util.UUID;

/**
 * Equivalent to IUserUseCase / UserUseCase.cs in the old .NET backend (Register/GetCurrentUser
 * subset — GetUsers/UpdateUser/DeleteUser are not ported yet).
 */
public interface UserService {

    UserResponse register(RegisterRequest request);

    CurrentUserResponse getCurrentUser(UUID userId);
}
