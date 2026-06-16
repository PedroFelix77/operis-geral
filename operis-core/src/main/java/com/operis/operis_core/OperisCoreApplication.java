package com.operis.operis_core;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = {
		"com.operis.operis_core",
		"com.operis.operis_common"
})
public class OperisCoreApplication {

	public static void main(String[] args) {
		SpringApplication.run(OperisCoreApplication.class, args);
	}

}
