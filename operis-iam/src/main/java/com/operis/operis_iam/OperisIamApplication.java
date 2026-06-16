package com.operis.operis_iam;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = {
		"com.operis.operis_iam",
		"com.operis.operis_common"
})
public class OperisIamApplication {

	public static void main(String[] args) {
		SpringApplication.run(OperisIamApplication.class, args);
	}

}
