const { Capsolver } = require('../lib');

/**
 * Capsolver Akamai BMP (Bot Management Platform) API format:
 *
 * Task type:
 * - AntiAkamaiBMPTask
 *
 * Required parameters:
 * - type: AntiAkamaiBMPTask
 * - url: The url of the target website
 *
 * Optional parameters:
 * - packageName: The package name of the app (for mobile apps)
 * - version: Version number
 * - country: Country code
 * - deviceName: Device name
 * - deviceId: Device ID
 * - proxy: Proxy configuration
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing Akamai BMP solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve Akamai BMP (Bot Management Platform)
        const result = await solver.akamaiBmp({
            url: 'https://example.com',
            // Optional parameters:
            // packageName: 'com.example.app',  // Package name
            // version: '1.0.0',  // App version
            // country: 'US',  // Country code
            // proxy: {
            //     type: 'http',
            //     address: 'proxy.example.com',
            //     port: 8080
            // }
        });

        console.log('Solution received:');
        console.log('Device Link:', result.deviceLink);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}