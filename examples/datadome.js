const { Capsolver } = require('../lib');

/**
 * Capsolver DataDome Slider API format:
 *
 * Task type:
 * - DataDomeSliderTask (proxy required)
 *
 * Required parameters:
 * - type: DataDomeSliderTask
 * - websiteURL: The URL of the target website
 * - captchaUrl: The DataDome captcha URL (from geo.captcha-delivery.com)
 * - proxy: Proxy configuration (REQUIRED - DataDome needs proxy)
 *
 * Optional parameters:
 * - userAgent: Browser user agent string
 *
 * Returns:
 * - cookie: The DataDome cookie value
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing DataDome solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve DataDome Slider
        const result = await solver.datadome({
            url: 'https://example.com',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            captchaUrl: 'https://geo.captcha-delivery.com/captcha/?initialCid=...',
            proxy: {  // Proxy is REQUIRED for DataDome
                type: 'http',
                address: 'proxy.example.com',
                port: 8080,
                login: 'username',
                password: 'password'
            }
        });

        console.log('Solution received:');
        console.log('Cookie:', result.cookie);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}