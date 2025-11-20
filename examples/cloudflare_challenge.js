const { Capsolver } = require('../lib');

/**
 * Capsolver Cloudflare Challenge API format:
 *
 * Task type:
 * - AntiCloudflareTask (proxy required)
 *
 * Required parameters:
 * - type: AntiCloudflareTask
 * - websiteURL: The URL of the target website
 * - proxy: Proxy configuration (REQUIRED - Cloudflare Challenge needs proxy)
 *
 * Optional parameters:
 * - userAgent: Browser user agent string
 *
 * Returns:
 * - cf_clearance: The cf_clearance cookie value
 * - cookies: All cookies from the session
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing Cloudflare Challenge solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve Cloudflare Challenge (5-second shield)
        const result = await solver.cloudflareChallenge({
            url: 'https://example.com',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            proxy: {  // Proxy is REQUIRED for Cloudflare Challenge
                type: 'http',
                address: 'proxy.example.com',
                port: 8080,
                login: 'username',
                password: 'password'
            }
        });

        console.log('Solution received:');
        console.log('CF Clearance:', result.cf_clearance);
        console.log('Cookies:', result.cookies);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}