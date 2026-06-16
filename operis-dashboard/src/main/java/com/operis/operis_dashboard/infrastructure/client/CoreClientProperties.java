package com.operis.operis_dashboard.infrastructure.client;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "app.core")
public class CoreClientProperties {

    private String baseUrl = "http://localhost:8082";
    private String serviceToken = "";
}
