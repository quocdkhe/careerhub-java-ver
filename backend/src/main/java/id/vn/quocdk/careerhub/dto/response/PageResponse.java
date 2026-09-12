package id.vn.quocdk.careerhub.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Equivalent to PageResult.cs (JobHunter.Service.DTOs) in the old .NET backend.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PageResponse<T> {

    private List<T> items;
    private int page;
    private int pageSize;
    private long totalCount;

    @JsonProperty("totalPage")
    public long getTotalPage() {
        return pageSize == 0 ? 0 : (totalCount + pageSize - 1) / pageSize;
    }
}
