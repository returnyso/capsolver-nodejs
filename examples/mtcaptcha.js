const { Capsolver } = require('../lib');

/**
 * Capsolver MTCaptcha API format:
 *
 * Task types:
 * - MtCaptchaTaskProxyLess (without proxy)
 * - MtCaptchaTask (with proxy)
 *
 * Required parameters:
 * - type: MtCaptchaTaskProxyLess or MtCaptchaTask
 * - websiteURL: The URL of the target website
 * - websiteKey: The MTCaptcha site key
 *
 * Optional parameters:
 * - proxy: Proxy configuration (for MtCaptchaTask)
 *
 * Returns:
 * - token: The MTCaptcha token
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing MTCaptcha solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve MTCaptcha
        const result = await solver.mtcaptcha({
            url: 'https://example.com',
            sitekey: 'MTPublic-KzqLY1cKH'  // MTCaptcha site key
            // Optional parameters:
            // proxy: { type: 'http', address: 'proxy.com', port: 8080 }
        });

        console.log('Solution received:');
        console.log('Token:', result.token);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}