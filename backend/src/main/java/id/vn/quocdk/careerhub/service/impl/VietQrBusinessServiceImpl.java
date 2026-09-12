package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.dto.response.CompanyTaxCodeInfoResponse;
import id.vn.quocdk.careerhub.exception.TooManyRequestsException;
import id.vn.quocdk.careerhub.service.VietQrBusinessService;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.NoSuchElementException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

/**
 * Equivalent to VietQrBusinessService.cs (JobHunter.Service.Service) in the old .NET backend.
 */
@Service
public class VietQrBusinessServiceImpl implements VietQrBusinessService {

    private final RestClient restClient = RestClient.create("https://api.vietqr.io/");

    @Override
    public CompanyTaxCodeInfoResponse getBusinessByTaxCode(String taxCode) {
        if (taxCode == null || taxCode.isBlank()) {
            throw new IllegalArgumentException("Tax code is required");
        }

        String encodedTaxCode = URLEncoder.encode(taxCode.trim(), StandardCharsets.UTF_8);

        VietQrBusinessResponse response = restClient.get()
                .uri("v2/business/{taxCode}", encodedTaxCode)
                .retrieve()
                .onStatus(status -> status.value() == 429,
                        (req, res) -> {
                            throw new TooManyRequestsException("VietQR rate limit exceeded. Please try again later.");
                        })
                .onStatus(HttpStatus.NOT_FOUND::equals,
                        (req, res) -> {
                            throw new NoSuchElementException("Tax code not found");
                        })
                .body(VietQrBusinessResponse.class);

        if (response == null || response.data() == null) {
            throw new NoSuchElementException("Tax code not found");
        }

        return response.data();
    }

    private record VietQrBusinessResponse(CompanyTaxCodeInfoResponse data) {
    }
}
