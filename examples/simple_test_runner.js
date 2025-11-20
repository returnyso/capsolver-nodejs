const { Capsolver, ValidationError, NetworkError, ApiError, TimeoutError } = require('../lib');

function printSeparator(title) {
    console.log('\n' + '='.repeat(50));
    console.log(title);
    console.log('='.repeat(50));
}

async function testBasicFunctionality() {
    printSeparator('Capsolver Node.js SDK - Simple Test Runner');

    let passedTests = 0;
    let failedTests = 0;

    // Test 1: Create solver without API key
    console.log('\n1. Testing solver creation without API key...');
    try {
        new Capsolver('');
        console.log('   ❌ FAILED: Should have thrown ValidationError');
        failedTests++;
    } catch (error) {
        if (error instanceof ValidationError) {
            console.log('   ✅ PASSED: ValidationError thrown correctly');
            passedTests++;
        } else {
            console.log(`   ❌ FAILED: Wrong error type: ${error.constructor.name}`);
            failedTests++;
        }
    }

    // Test 2: Create solver with API key
    console.log('\n2. Testing solver creation with API key...');
    try {
        const solver = new Capsolver('TEST_API_KEY');
        console.log('   ✅ PASSED: Solver created successfully');
        passedTests++;
    } catch (error) {
        console.log(`   ❌ FAILED: ${error.message}`);
        failedTests++;
    }

    // Test 3: Test exception hierarchy
    console.log('\n3. Testing exception hierarchy...');
    try {
        const validationError = new ValidationError('Test error');
        const networkError = new NetworkError('Network failed');
        const apiError = new ApiError('API failed', 'ERROR_CODE');
        const timeoutError = new TimeoutError('Timeout', 30);

        if (validationError.message === 'Test error' &&
            networkError.message === 'Network failed' &&
            apiError.errorCode === 'ERROR_CODE' &&
            timeoutError.timeoutSeconds === 30) {
            console.log('   ✅ PASSED: All exceptions working correctly');
            passedTests++;
        } else {
            console.log('   ❌ FAILED: Exception properties not set correctly');
            failedTests++;
        }
    } catch (error) {
        console.log(`   ❌ FAILED: ${error.message}`);
        failedTests++;
    }

    // Test 4: Test solver methods exist
    console.log('\n4. Testing solver methods...');
    try {
        const solver = new Capsolver('TEST_API_KEY');
        const methods = [
            'getBalance', 'solve',
            'recaptchaV2', 'recaptchaV3', 'recaptchaEnterprise', 'recaptchaClassification',
            'geetest', 'geetestV4',
            'imageToText',
            'mtcaptcha', 'datadome',
            'cloudflareTurnstile', 'cloudflareChallenge',
            'awsWaf', 'awsWafClassification',
            'akamaiWeb', 'akamaiBmp',
            'impervaCaptcha', 'visionEngine'
        ];

        const missing = methods.filter(m => typeof solver[m] !== 'function');

        if (missing.length === 0) {
            console.log('   ✅ PASSED: All methods present');
            passedTests++;
        } else {
            console.log(`   ❌ FAILED: Missing methods: ${missing.join(', ')}`);
            failedTests++;
        }
    } catch (error) {
        console.log(`   ❌ FAILED: ${error.message}`);
        failedTests++;
    }

    // Test 5: Test configuration
    console.log('\n5. Testing solver configuration...');
    try {
        const solver = new Capsolver('TEST_API_KEY', {
            defaultTimeout: 180,
            pollingInterval: 5,
            appId: 'TEST_APP_ID'
        });

        if (solver.defaultTimeout === 180 &&
            solver.pollingInterval === 5 &&
            solver.appId === 'TEST_APP_ID') {
            console.log('   ✅ PASSED: Configuration applied correctly');
            passedTests++;
        } else {
            console.log('   ❌ FAILED: Configuration not applied correctly');
            failedTests++;
        }
    } catch (error) {
        console.log(`   ❌ FAILED: ${error.message}`);
        failedTests++;
    }

    // Test 6: Test proxy parsing
    console.log('\n6. Testing proxy configuration...');
    try {
        const solver = new Capsolver('TEST_API_KEY');
        const taskData = {};

        // Test string proxy format
        solver.addProxyData(taskData, 'http://user:pass@proxy.com:8080');

        if (taskData.proxyType === 'http' &&
            taskData.proxyAddress === 'proxy.com' &&
            taskData.proxyPort === 8080 &&
            taskData.proxyLogin === 'user' &&
            taskData.proxyPassword === 'pass') {
            console.log('   ✅ PASSED: Proxy string parsed correctly');
            passedTests++;
        } else {
            console.log('   ❌ FAILED: Proxy string not parsed correctly');
            failedTests++;
        }
    } catch (error) {
        console.log(`   ❌ FAILED: ${error.message}`);
        failedTests++;
    }

    // Test 7: Test validation of solve method
    console.log('\n7. Testing solve method validation...');
    try {
        const solver = new Capsolver('TEST_API_KEY');

        try {
            await solver.solve(null);
            console.log('   ❌ FAILED: Should have thrown ValidationError for null task');
            failedTests++;
        } catch (error) {
            if (error instanceof ValidationError) {
                console.log('   ✅ PASSED: Validation works correctly');
                passedTests++;
            } else {
                console.log(`   ❌ FAILED: Wrong error type: ${error.constructor.name}`);
                failedTests++;
            }
        }
    } catch (error) {
        console.log(`   ❌ FAILED: ${error.message}`);
        failedTests++;
    }

    // Print summary
    printSeparator('Test Summary');
    const totalTests = passedTests + failedTests;
    console.log(`Total tests: ${totalTests}`);
    console.log(`✅ Passed: ${passedTests}`);
    console.log(`❌ Failed: ${failedTests}`);
    console.log(`Success rate: ${((passedTests / totalTests) * 100).toFixed(2)}%`);

    if (failedTests === 0) {
        console.log('\n🎉 All tests passed!');
    } else {
        console.log(`\n⚠️ ${failedTests} test(s) failed.`);
    }
}

if (require.main === module) {
    testBasicFunctionality().catch(console.error);
}