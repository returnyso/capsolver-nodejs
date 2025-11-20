const { Capsolver } = require('../lib');

/**
 * Capsolver GeeTest v4 API format:
 *
 * Task types:
 * - GeeTestTaskProxyLess (without proxy)
 * - GeeTestTask (with proxy)
 *
 * Required parameters:
 * - type: GeeTestTaskProxyLess or GeeTestTask
 * - websiteURL: Web address of the website using Geetest
 * - captchaId: The captcha ID from GeeTest v4
 *
 * Optional parameters:
 * - geetestApiServerSubdomain: API server subdomain (e.g., api-na.geetest.com)
 * - proxy: Proxy configuration (for GeeTestTask)
 *
 * Returns:
 * - lot_number: The lot number
 * - pass_token: The pass token
 * - gen_time: Generation timestamp
 * - captcha_output: The captcha output
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing GeeTest v4 solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve GeeTest v4
        const result = await solver.geetestV4({
            url: 'https://www.geetest.com/adaptive-captcha-demo',
            captchaId: '72c9a510341b2a0d869cd026772dcbcd'
            // Optional parameters:
            // geetestApiServerSubdomain: 'api-na.geetest.com',  // For specific regions
            // proxy: { type: 'http', address: 'proxy.com', port: 8080 }
        });

        console.log('Solution received:');
        console.log('Captcha ID:', result.captcha_id);
        console.log('Lot Number:', result.lot_number);
        console.log('Pass Token:', result.pass_token);
        console.log('Gen Time:', result.gen_time);
        console.log('Captcha Output:', result.captcha_output);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}