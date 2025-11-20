const { Capsolver } = require('../lib');

/**
 * Capsolver Imperva (contains third-party captcha) API format:
 *
 * Task type:
 * - AntiImpervaTask (with proxy)
 * - AntiImpervaTaskProxyless (without proxy)
 *
 * Required parameters:
 * - type: AntiImpervaTask or AntiImpervaTaskProxyless
 * - websiteURL: The website url
 * - html: The html of Incapsula when you request the target website
 *
 * Optional parameters:
 * - userAgent: The default is Chrome135, currently supports chrome135-137
 * - proxy: Proxy configuration (for AntiImpervaTask)
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing Imperva/Incapsula solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve Imperva (contains third-party captcha)
        const result = await solver.impervaCaptcha({
            url: 'https://example.com',
            html: '',  // The HTML content of Incapsula page when you request the target website
            // Optional parameters:
            // userAgent: 'Chrome135',  // Chrome135-137 supported
            // proxy: {
            //     type: 'http',
            //     address: 'proxy.example.com',
            //     port: 8080
            // }
        });

        console.log('Solution received:');
        console.log('Cookies:', result.cookies);
        console.log('User Agent:', result.userAgent);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}