const { Capsolver } = require('../lib');

/**
 * Capsolver ReCaptcha v3 API format:
 *
 * Task types:
 * - ReCaptchaV3Task
 * - ReCaptchaV3TaskProxyLess
 * - ReCaptchaV3EnterpriseTask
 * - ReCaptchaV3EnterpriseTaskProxyLess
 *
 * Required parameters:
 * - type: Task type (one of the above)
 * - websiteURL: Address of website with recaptcha
 * - websiteKey: Recaptcha website key
 *
 * Optional parameters:
 * - proxy: Proxy configuration (for non-ProxyLess tasks)
 * - pageAction: For ReCaptchaV3 - find value by searching for grecaptcha.execute
 * - enterprisePayload: For enterprise version - search for grecaptcha.enterprise.render and pass the s parameter
 * - isSession: When enabled, returns recaptcha-ca-t value (used as cookie, usually in v3)
 * - apiDomain: Domain for loading captcha (www.google.com or www.recaptcha.net)
 * - minScore: Minimum score required (0.1 - 0.9)
 *
 * Note: recaptcha-ca-e value (usually appears in v2) will be automatically returned if present
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing ReCAPTCHA v3 solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // ReCAPTCHA v3 example
        const result = await solver.recaptchaV3({
            url: 'https://www.google.com/recaptcha/api2/demo',
            sitekey: '6LfW6wATAAAAAHLqO2pb8bDBahxlMxNdo9g947u9',
            pageAction: 'submit',  // Found by searching for grecaptcha.execute
            minScore: 0.7  // Minimum score required (0.1 - 0.9)
            // Optional parameters:
            // enterprise: true,  // Set if using enterprise version
            // enterprise_payload: {},  // S parameter for enterprise
            // is_session: true,  // To get recaptcha-ca-t cookie value
            // api_domain: 'www.google.com'  // or 'www.recaptcha.net'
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