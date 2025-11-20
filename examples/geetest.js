const { Capsolver } = require('../lib');

/**
 * Capsolver GeeTest v3 API format:
 *
 * Task types:
 * - GeeTestTask (with proxy)
 * - GeeTestTaskProxyless (without proxy)
 *
 * Required parameters:
 * - type: GeeTestTask or GeeTestTaskProxyless
 * - websiteURL: Web address of the website using Geetest
 * - gt: Required for GeeTest v3 (the gt value from the captcha)
 * - challenge: Required for GeeTest v3 (must be fetched dynamically)
 *
 * Optional parameters:
 * - geetestApiServerSubdomain: Special api subdomain (example: api.geetest.com)
 * - proxy: Proxy configuration (for GeeTestTask)
 *
 * Note: The challenge parameter must be fetched dynamically from the target site
 * as it changes with each request.
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing GeeTest v3 solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve GeeTest v3
        // Note: challenge parameter must be fetched dynamically from target site
        const result = await solver.geetest({
            url: 'https://www.geetest.com/demo',
            gt: '647f5ed2ed8acb4be36784e01556bb71',
            challenge: '12345693ac449c6sac562v69212c56b2'  // This should be fetched dynamically
            // Optional parameters:
            // geetestApiServerSubdomain: 'api.geetest.com',  // Optional API subdomain
            // proxy: { type: 'http', address: 'proxy.com', port: 8080 }  // Optional proxy
        });

        console.log('Solution received:');
        console.log('Challenge:', result.challenge);
        console.log('Validate:', result.validate);
        console.log('Seccode:', result.seccode);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}