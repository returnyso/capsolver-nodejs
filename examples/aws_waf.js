const { Capsolver } = require('../lib');

/**
 * Capsolver AWS WAF API format:
 *
 * Task types:
 * - AntiAwsWafTask (with proxy)
 * - AntiAwsWafTaskProxyless (without proxy)
 *
 * Required parameters:
 * - type: AntiAwsWafTask or AntiAwsWafTaskProxyless
 * - websiteURL: The URL of the target website
 *
 * Optional parameters:
 * - awsKey: AWS WAF site key
 * - awsContext: The context value
 * - awsIv: The IV value
 * - awsChallengeJs: Challenge script URL
 * - awsCaptchaApiJs: Captcha API script URL
 * - proxy: Proxy configuration (for AntiAwsWafTask)
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing AWS WAF solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve AWS WAF
        const result = await solver.awsWaf({
            url: 'https://example.com',
            context: 'base64_encoded_context_value',  // AWS challenge context
            iv: 'base64_encoded_iv_value',  // Base64 encoded IV
            // Optional parameters:
            // sitekey: 'AQIDAHjcYu...',  // AWS WAF site key
            // challenge_script: 'https://example.com/challenge.js',
            // captcha_script: 'https://example.com/captcha.js',
            // proxy: {
            //     type: 'http',
            //     address: 'proxy.example.com',
            //     port: 8080
            // }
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