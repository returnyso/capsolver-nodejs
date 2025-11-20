const { Capsolver } = require('../lib');

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing Capsolver with App ID...');

    // Initialize solver with App ID
    const solver = new Capsolver(apiKey, {
        appId: '40AEDC3A-8889-4266-87A9-0972A85B7780'
    });

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve a CAPTCHA with App ID automatically included
        const result = await solver.recaptchaV2(
            'https://www.google.com/recaptcha/api2/demo',
            '6Le-wvkSAAAAAPBMRTvw0Q4Muexq9bi0DJwx_mJ-'
        );

        console.log('Solution received (with App ID):');
        console.log('Token:', result.gRecaptchaResponse);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}