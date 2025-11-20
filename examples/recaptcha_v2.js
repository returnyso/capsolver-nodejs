const { Capsolver } = require('../lib');

/**
 * Capsolver ReCaptcha v2 API format:
 *
 * Task types:
 * - ReCaptchaV2TaskProxyless
 * - ReCaptchaV2Task
 * - ReCaptchaV2EnterpriseTask
 * - ReCaptchaV2EnterpriseTaskProxyless
 *
 * Required parameters:
 * - type: Task type (one of the above)
 * - websiteURL: The target webpage that loads the captcha (use full URL, not just host)
 * - websiteKey: Recaptcha website key
 *
 * Optional parameters:
 * - proxy: Proxy configuration (for non-Proxyless tasks)
 * - pageAction: For ReCaptchaV2, if there's an action parameter in /anchor endpoint
 * - recaptchaDataSValue: For normal v2, if there's an s parameter in /anchor endpoint payload
 * - enterprisePayload: For enterprise v2, if there's an s parameter in /anchor endpoint payload
 * - isInvisible: Pass true if no "I'm not a robot" checkbox (invisible mode)
 * - isSession: When enabled, returns recaptcha-ca-t value (used as cookie, usually in v3)
 * - apiDomain: Domain for loading captcha (www.google.com or www.recaptcha.net)
 *
 * Note: recaptcha-ca-e value (appears in v2) will be automatically returned if present
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing ReCAPTCHA v2 solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Standard ReCAPTCHA v2 example
        const result = await solver.recaptchaV2({
            url: 'https://www.google.com/recaptcha/api2/demo',
            sitekey: '6Le-wvkSAAAAAPBMRTvw0Q4Muexq9bi0DJwx_mJ-'
            // Optional parameters:
            // invisible: true,  // Set if captcha is invisible
            // enterprise: true,  // Set if using enterprise version
            // action: '',  // Page action if applicable
            // data_s: '',  // S parameter value if present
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