package id.vn.quocdk.careerhub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CareerhubApplication {
	public static void main(String[] args) {
		SpringApplication.run(CareerhubApplication.class, args);
	}
}
