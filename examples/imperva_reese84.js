const { Capsolver } = require('../lib');

/**
 * Capsolver Imperva (Reese84 Cookie) API format:
 *
 * Task type:
 * - AntiImpervaTaskProxyless
 *
 * Required parameters:
 * - type: AntiImpervaTaskProxyless
 * - websiteURL: The website url
 * - reeseScriptURL: The reese84 script URL, it usually has several dashes (-) and random words
 *
 * Optional parameters:
 * - script: The JavaScript obtained from doing a GET request to the reeseScriptURL
 * - userAgent: The default is Chrome135, currently supports chrome135-137
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing Imperva Reese84 cookie generation...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Imperva Reese84 cookie example
        const result = await solver.imperva({
            url: '',  // The website URL
            reese_script_url: '',  // The reese84 script URL with dashes and random words
            // Optional parameters:
            // script: '',  // JavaScript content from GET request to reeseScriptURL
            // userAgent: 'Chrome135'  // Chrome135-137 supported
        });

        console.log('Imperva Reese84 cookie generated successfully!');
        console.log('Cookie:', result);

    } catch (error) {
        console.error('Error solving captcha:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}