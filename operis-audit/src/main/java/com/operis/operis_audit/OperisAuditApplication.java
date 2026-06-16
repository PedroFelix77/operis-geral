package com.operis.operis_audit;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = {
		"com.operis.operis_audit",
		"com.operis.operis_common"
})
public class OperisAuditApplication {

	public static void main(String[] args) {
		SpringApplication.run(OperisAuditApplication.class, args);
	}

}
