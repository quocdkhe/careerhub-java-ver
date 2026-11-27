package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.request.CreateUserRequest;
import id.vn.quocdk.careerhub.dto.request.RegisterRequest;
import id.vn.quocdk.careerhub.dto.request.UpdateUserRequest;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.CurrentUserResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.UserInfoResponse;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Equivalent to UserController.cs in the old .NET backend. Every response is wrapped in
 * {@link ApiResponse}, matching ResponseBase&lt;T&gt; in the old backend.
 */
@RestController
@RequestMapping("/api/v1/users")
@Tag(name = "Users", description = "User registration, profile, and admin management")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @SecurityRequirement(name = "cookieAuth")
    @Operation(summary = "List users (admin)")
    public ResponseEntity<ApiResponse<PageResponse<UserInfoResponse>>> getUsers(
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "pageSize", defaultValue = "10") int pageSize) {
        return ResponseEntity.ok(ApiResponse.success(userService.getUsers(search, page, pageSize)));
    }

    @GetMapping("/me")
    @SecurityRequirement(name = "cookieAuth")
    @Operation(summary = "Get the currently authenticated user's profile")
    public ResponseEntity<ApiResponse<CurrentUserResponse>> getCurrentUser(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(userService.getCurrentUser(principal.id())));
    }

    @PostMapping("/register")
    @Operation(summary = "Register a new candidate account")
    public ResponseEntity<ApiResponse<String>> register(@Valid @RequestBody RegisterRequest request) {
        userService.register(request);
        return ResponseEntity.ok(ApiResponse.message("User registered successfully"));
    }

    @PutMapping("/me")
    @SecurityRequirement(name = "cookieAuth")
    @Operation(summary = "Update the currently authenticated user's profile")
    public ResponseEntity<ApiResponse<CurrentUserResponse>> updateUser(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateUserRequest request) {
        return ResponseEntity.ok(ApiResponse.success(userService.updateUser(principal.id(), request)));
    }

    @DeleteMapping("/{id}")
    @SecurityRequirement(name = "cookieAuth")
    @Operation(summary = "Delete a user (admin)")
    public ResponseEntity<ApiResponse<String>> deleteUser(@PathVariable("id") UUID id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.message("User deleted successfully"));
    }

    @PostMapping
    @SecurityRequirement(name = "cookieAuth")
    @Operation(summary = "Create a user (admin)")
    public ResponseEntity<ApiResponse<CurrentUserResponse>> createUser(@Valid @RequestBody CreateUserRequest request) {
        return ResponseEntity.ok(ApiResponse.success(userService.createUser(request)));
    }

    @PostMapping("/avatar")
    @SecurityRequirement(name = "cookieAuth")
    @Operation(summary = "Upload the currently authenticated user's avatar")
    public ResponseEntity<ApiResponse<String>> updateAvatar(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestPart("request") MultipartFile file) {
        userService.updateAvatar(principal.id(), file);
        return ResponseEntity.ok(ApiResponse.message("Avatar updated successfully"));
    }
}
