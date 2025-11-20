const { Capsolver } = require('../lib');

/**
 * Capsolver Akamai Web API format:
 *
 * Task types:
 * - AntiAkamaiWebTask (with proxy)
 * - AntiAkamaiWebTaskProxyless (without proxy)
 *
 * Required parameters:
 * - type: AntiAkamaiWebTask or AntiAkamaiWebTaskProxyless
 * - url: The url of the target website
 *
 * Optional parameters:
 * - version: Akamai's version (2.0, 3.0) - default is 2.0
 * - abck: Akamai's abck cookie value
 * - bmsz: Akamai's bmsz cookie value
 * - script: Akamai's script
 * - sensorCount: Number of sensors required, currently only 1-3 are supported (default: 1)
 * - userAgent: The userAgent of Windows Chrome
 * - proxy: Proxy configuration (for AntiAkamaiWebTask)
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing Akamai Web solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve Akamai Web
        const result = await solver.akamaiWeb({
            url: 'https://example.com',
            // Optional parameters
            // proxy: {
            //     type: 'http',
            //     address: 'proxy.example.com',
            //     port: 8080,
            //     login: 'username',
            //     password: 'password'
            // },
            // abck: 'optional_abck_value',
            // bmsz: 'optional_bmsz_value',
            version: '2.0',
            sensorCount: 1
        });

        console.log('Solution received:');
        console.log('Sensor Data:', result.sensorData);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}