const { Capsolver } = require('../lib');

async function testAllCaptchaTypes() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('='.repeat(50));
    console.log('Testing All Captcha Types');
    console.log('='.repeat(50));

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}\n`);

        const tests = [
            {
                name: 'ReCAPTCHA v2',
                test: async () => {
                    return await solver.recaptchaV2(
                        'https://www.google.com/recaptcha/api2/demo',
                        '6Le-wvkSAAAAAPBMRTvw0Q4Muexq9bi0DJwx_mJ-'
                    );
                }
            },
            {
                name: 'ReCAPTCHA v3',
                test: async () => {
                    return await solver.recaptchaV3(
                        'https://www.google.com/recaptcha/api2/demo',
                        '6LfW6wATAAAAAHLqO2pb8bDBahxlMxNdo9g947u9',
                        { pageAction: 'submit' }
                    );
                }
            },
            {
                name: 'ReCAPTCHA Enterprise',
                test: async () => {
                    return await solver.recaptchaEnterprise(
                        'https://example.com',
                        '6LcR_okUAAAAAPYrDfw7FXTEPp8H-sGzpVNaUfBN'
                    );
                }
            },
            {
                name: 'GeeTest v3',
                test: async () => {
                    return await solver.geetest(
                        'https://www.geetest.com/demo',
                        '647f5ed2ed8acb4be36784e01556bb71',
                        '12345693ac449c6sac562v69212c56b2'
                    );
                }
            },
            {
                name: 'GeeTest v4',
                test: async () => {
                    return await solver.geetestV4(
                        'https://www.geetest.com/adaptive-captcha-demo',
                        '72c9a510341b2a0d869cd026772dcbcd'
                    );
                }
            },
            {
                name: 'Cloudflare Turnstile',
                test: async () => {
                    return await solver.cloudflareTurnstile(
                        'https://demo.turnstile.workers.dev',
                        '0x4AAAAAAAJel0hpG0Q7gaev'
                    );
                }
            },
            {
                name: 'MTCaptcha',
                test: async () => {
                    return await solver.mtcaptcha(
                        'https://example.com',
                        'MTPublic-KzqLY1cKH'
                    );
                }
            },
            {
                name: 'Image to Text',
                test: async () => {
                    return await solver.imageToText('base64_image_data');
                }
            }
        ];

        const results = [];

        for (const test of tests) {
            console.log(`Testing ${test.name}...`);
            try {
                const result = await test.test();
                console.log(`✅ ${test.name} - Success`);
                results.push({ name: test.name, status: 'Success', result });
            } catch (error) {
                console.log(`❌ ${test.name} - Failed: ${error.message}`);
                results.push({ name: test.name, status: 'Failed', error: error.message });
            }
            console.log();
        }

        // Summary
        console.log('='.repeat(50));
        console.log('Test Summary');
        console.log('='.repeat(50));

        const successful = results.filter(r => r.status === 'Success').length;
        const failed = results.filter(r => r.status === 'Failed').length;

        console.log(`Total tests: ${results.length}`);
        console.log(`Successful: ${successful}`);
        console.log(`Failed: ${failed}`);
        console.log(`Success rate: ${((successful / results.length) * 100).toFixed(2)}%`);

    } catch (error) {
        console.error('Fatal error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    testAllCaptchaTypes();
}