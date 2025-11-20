const { Capsolver } = require('../lib');

/**
 * Capsolver ReCAPTCHA Enterprise API format:
 *
 * Task types:
 * - ReCaptchaV2EnterpriseTask (with proxy)
 * - ReCaptchaV2EnterpriseTaskProxyLess (without proxy)
 * - ReCaptchaV3EnterpriseTask (v3 with proxy)
 * - ReCaptchaV3EnterpriseTaskProxyLess (v3 without proxy)
 *
 * Required parameters:
 * - type: One of the task types above
 * - websiteURL: The target webpage URL
 * - websiteKey: ReCAPTCHA Enterprise site key
 *
 * Optional parameters:
 * - pageAction: Action parameter (for v3)
 * - minScore: Minimum score required (for v3, 0.1 - 0.9)
 * - enterprisePayload: S parameter if present
 * - apiDomain: Domain for loading captcha
 * - proxy: Proxy configuration (for proxy tasks)
 *
 * Returns:
 * - gRecaptchaResponse: The token
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing ReCAPTCHA Enterprise solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve ReCAPTCHA Enterprise
        const result = await solver.recaptchaEnterprise({
            url: 'https://example.com',
            sitekey: '6LcR_okUAAAAAPYrDfw7FXTEPp8H-sGzpVNaUfBN',
            pageAction: 'login',  // Action parameter if applicable
            apiDomain: 'recaptcha.net'  // or 'www.google.com'
            // Optional parameters:
            // enterprisePayload: {},  // S parameter for enterprise
            // minScore: 0.7,  // For v3, minimum score
            // proxy: { type: 'http', address: 'proxy.com', port: 8080 }
        });

        console.log('Solution received:');
        console.log('Token:', result.gRecaptchaResponse);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}