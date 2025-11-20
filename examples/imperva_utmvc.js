const { Capsolver } = require('../lib');

/**
 * Capsolver Imperva (UTMVC Cookie) API format:
 *
 * Task type:
 * - AntiImpervaTaskProxyless
 *
 * Required parameters:
 * - type: AntiImpervaTaskProxyless
 * - websiteURL: The website url
 * - scriptURL: The script URL of incapsula, it usually contains _Incapsula_Resource
 * - isUtmvc: Please set it to true
 * - cookies: Array of cookies whose names begin with incap_ses_
 *
 * Optional parameters:
 * - userAgent: The default is Chrome135, currently supports chrome135-137
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing Imperva UTMVC cookie generation...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Imperva UTMVC cookie example
        const result = await solver.imperva({
            url: '',  // The website URL
            script_url: '',  // Script URL containing _Incapsula_Resource
            is_utmvc: true,  // Must be set to true for UTMVC
            cookies: [
                // Include all cookies starting with incap_ses_
                // Example format:
                // { name: 'incap_ses_xxx', value: 'cookie_value' },
                // { name: 'incap_ses_yyy', value: 'another_value' }
            ],
            // Optional:
            // userAgent: 'Chrome135'  // Chrome135-137 supported
        });

        console.log('Imperva UTMVC cookie generated successfully!');
        console.log('Cookie:', result);

    } catch (error) {
        console.error('Error solving captcha:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}