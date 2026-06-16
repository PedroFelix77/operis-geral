package com.operis.operis_dashboard;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = {
		"com.operis.operis_dashboard", "com.operis.operis_common"
})
public class OperisDashboardApplication {

	public static void main(String[] args) {
		SpringApplication.run(OperisDashboardApplication.class, args);
	}

}
