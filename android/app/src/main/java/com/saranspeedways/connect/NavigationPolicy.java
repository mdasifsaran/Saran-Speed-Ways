package com.saranspeedways.connect;

import java.net.URI;

final class NavigationPolicy {
    static boolean internal(String value, String origin) {
        try {
            URI url = URI.create(value), site = URI.create(origin);
            return "https".equalsIgnoreCase(url.getScheme())
                && site.getHost().equalsIgnoreCase(url.getHost())
                && url.getRawUserInfo() == null
                && (url.getPort() == -1 || url.getPort() == 443);
        } catch (RuntimeException e) { return false; }
    }
    static boolean external(String value) {
        try {
            String scheme = URI.create(value).getScheme();
            return "https".equalsIgnoreCase(scheme) || "mailto".equalsIgnoreCase(scheme) || "tel".equalsIgnoreCase(scheme);
        } catch (RuntimeException e) { return false; }
    }
}
