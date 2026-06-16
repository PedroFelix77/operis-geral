package com.operis.operis_core.application.epirequest;

/**
 * Optional response note used when approving or rejecting a request.
 */
public record HandleEpiRequestRequest(
        String responseNote
) {}
