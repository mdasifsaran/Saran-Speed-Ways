package com.saranspeedways.connect;
import org.junit.Test;
import static org.junit.Assert.*;
public class NavigationPolicyTest {
    private static final String SITE = "https://saran-speed-ways.vercel.app";
    @Test public void allowsOnlyTrustedHttpsOrigin() {
        assertTrue(NavigationPolicy.internal(SITE + "/app", SITE));
        assertTrue(NavigationPolicy.internal(SITE + ":443/admin/dashboard", SITE));
        for (String value : new String[]{"http://saran-speed-ways.vercel.app", SITE + ".evil.example/app", "https://saran-speed-ways.vercel.app@evil.example", "https://user@saran-speed-ways.vercel.app", SITE + ":444/app", "file:///etc/passwd", "javascript:alert(1)", "//saran-speed-ways.vercel.app/app", "not a URL"})
            assertFalse(value, NavigationPolicy.internal(value, SITE));
    }
    @Test public void blocksUnsafeExternalSchemes() {
        assertTrue(NavigationPolicy.external("https://example.com"));
        assertTrue(NavigationPolicy.external("mailto:contact@example.com"));
        assertTrue(NavigationPolicy.external("tel:+911234567890"));
        for (String value : new String[]{"intent://example", "javascript:alert(1)", "file:///tmp/file", "content://contacts", "data:text/html,hello", "http://example.com"})
            assertFalse(NavigationPolicy.external(value));
    }
}
