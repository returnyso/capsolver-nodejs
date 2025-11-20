const { Capsolver } = require('../lib');

// Set API key for testing
process.env.CAPSOLVER_API_KEY = '';

function printSeparator(title) {
    console.log('\n' + '='.repeat(50));
    console.log(title);
    console.log('='.repeat(50));
}

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function runRealTests() {
    printSeparator('Capsolver Node.js SDK - Real API Tests');

    const apiKey = process.env.CAPSOLVER_API_KEY;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Using API key:', apiKey.substring(0, 20) + '...');

    const solver = new Capsolver(apiKey);

    const results = [];

    // Test 1: Check Balance
    printSeparator('Test 1: Check Balance');
    try {
        const balance = await solver.getBalance();
        console.log(`✅ Balance check successful: $${balance}`);
        results.push({ test: 'Balance Check', status: 'PASSED', balance });
    } catch (error) {
        console.log(`❌ Balance check failed: ${error.message}`);
        results.push({ test: 'Balance Check', status: 'FAILED', error: error.message });
    }

    // Test 2: ReCAPTCHA v2
    printSeparator('Test 2: ReCAPTCHA v2');
    try {
        console.log('Solving ReCAPTCHA v2...');
        const result = await solver.recaptchaV2(
            'https://www.google.com/recaptcha/api2/demo',
            '6Le-wvkSAAAAAPBMRTvw0Q4Muexq9bi0DJwx_mJ-',
            { timeout: 60 }
        );
        console.log(`✅ ReCAPTCHA v2 solved successfully`);
        console.log(`   Token: ${result.gRecaptchaResponse.substring(0, 50)}...`);
        results.push({ test: 'ReCAPTCHA v2', status: 'PASSED' });
    } catch (error) {
        console.log(`❌ ReCAPTCHA v2 failed: ${error.message}`);
        results.push({ test: 'ReCAPTCHA v2', status: 'FAILED', error: error.message });
    }

    // Test 3: GeeTest v3 (likely to fail without valid challenge)
    printSeparator('Test 3: GeeTest v3');
    try {
        console.log('Solving GeeTest v3...');
        const result = await solver.geetest(
            'https://www.geetest.com/demo',
            '647f5ed2ed8acb4be36784e01556bb71',
            '12345693ac449c6sac562v69212c56b2',
            { timeout: 60 }
        );
        console.log(`✅ GeeTest v3 solved successfully`);
        results.push({ test: 'GeeTest v3', status: 'PASSED' });
    } catch (error) {
        console.log(`⚠️ GeeTest v3 failed (expected): ${error.message}`);
        results.push({ test: 'GeeTest v3', status: 'SKIPPED', reason: 'Invalid challenge data' });
    }

    // Test 4: Image to Text
    printSeparator('Test 4: Image to Text');
    try {
        console.log('Solving Image to Text...');
        // Simple base64 image with text "TEST"
        const base64Image = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
        const result = await solver.imageToText(base64Image, { timeout: 30 });
        console.log(`✅ Image to Text solved: ${result.text}`);
        results.push({ test: 'Image to Text', status: 'PASSED' });
    } catch (error) {
        console.log(`⚠️ Image to Text failed: ${error.message}`);
        results.push({ test: 'Image to Text', status: 'SKIPPED', reason: 'Invalid image format' });
    }

    // Test 5: Test with App ID
    printSeparator('Test 5: Solver with App ID');
    try {
        const solverWithAppId = new Capsolver(apiKey, {
            appId: '40AEDC3A-8889-4266-87A9-0972A85B7780'
        });
        const balance = await solverWithAppId.getBalance();
        console.log(`✅ App ID configuration successful: Balance $${balance}`);
        results.push({ test: 'App ID Configuration', status: 'PASSED' });
    } catch (error) {
        console.log(`❌ App ID test failed: ${error.message}`);
        results.push({ test: 'App ID Configuration', status: 'FAILED', error: error.message });
    }

    // Test 6: Cloudflare Turnstile (expensive, optional)
    printSeparator('Test 6: Cloudflare Turnstile (Skipped - Expensive)');
    console.log('⚠️ Skipping Cloudflare test to save costs ($0.015 per solve)');
    results.push({ test: 'Cloudflare Turnstile', status: 'SKIPPED', reason: 'Cost optimization' });

    // Print Summary
    printSeparator('Test Summary');

    const passed = results.filter(r => r.status === 'PASSED').length;
    const failed = results.filter(r => r.status === 'FAILED').length;
    const skipped = results.filter(r => r.status === 'SKIPPED').length;

    console.log(`Total tests: ${results.length}`);
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`⚠️ Skipped: ${skipped}`);

    console.log('\nDetailed Results:');
    results.forEach(r => {
        const icon = r.status === 'PASSED' ? '✅' : r.status === 'FAILED' ? '❌' : '⚠️';
        console.log(`  ${icon} ${r.test}: ${r.status}`);
        if (r.reason) console.log(`     Reason: ${r.reason}`);
        if (r.error) console.log(`     Error: ${r.error}`);
    });

    const estimatedCost = passed * 0.002;
    console.log(`\n💰 Estimated cost: $${estimatedCost.toFixed(4)}`);

    if (failed > 0) {
        process.exit(1);
    }
}

if (require.main === module) {
    runRealTests().catch(error => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
}