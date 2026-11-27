package id.vn.quocdk.careerhub.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SaveCvRequest {

    @NotBlank(message = "Tên CV không được để trống")
    private String name;

    @NotBlank(message = "Mẫu CV không được để trống")
    private String templateId;

    @NotNull(message = "Sections is required")
    private Object sections;

    @NotNull(message = "Style is required")
    private Object style;
}
