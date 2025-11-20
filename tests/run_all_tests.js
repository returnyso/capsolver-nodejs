#!/usr/bin/env node

/**
 * Run all Capsolver Node.js SDK tests
 * This script runs all test files and generates a summary report
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Terminal colors
const colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m'
};

// Test files to run
const testFiles = [
    'test_solver.js',
    'test_api_client.js',
    'test_exceptions.js',
    'test_recaptcha.js',
    'test_geetest.js',
    'test_cloudflare.js',
    'test_image_to_text.js',
    'test_mtcaptcha.js',
    'test_aws_waf.js',
    'test_all_captcha_types.js',
    'test_vision_engine.js',
    'test_akamai_bmp.js',
    'test_recaptcha_enterprise.js',
    'test_antibot_systems.js',
    'test_app_id.js',
    'test_all_supported_types.js'
];

// Test results storage
const results = {
    passed: [],
    failed: [],
    skipped: [],
    totalTime: 0,
    startTime: Date.now()
};

// Run a single test file
function runTest(testFile) {
    return new Promise((resolve, reject) => {
        console.log(`${colors.cyan}Running ${testFile}...${colors.reset}`);

        const testPath = path.join(__dirname, testFile);

        // Check if file exists
        if (!fs.existsSync(testPath)) {
            console.log(`${colors.yellow}Warning: ${testFile} not found, skipping...${colors.reset}`);
            results.skipped.push(testFile);
            resolve({ file: testFile, status: 'skipped' });
            return;
        }

        const startTime = Date.now();
        const jest = spawn('npx', ['jest', testPath, '--no-coverage'], {
            shell: true,
            stdio: 'pipe'
        });

        let output = '';
        let errorOutput = '';

        jest.stdout.on('data', (data) => {
            output += data.toString();
        });

        jest.stderr.on('data', (data) => {
            errorOutput += data.toString();
        });

        jest.on('close', (code) => {
            const duration = Date.now() - startTime;

            if (code === 0) {
                console.log(`${colors.green}✓ ${testFile} passed (${duration}ms)${colors.reset}`);
                results.passed.push({
                    file: testFile,
                    duration: duration,
                    output: output
                });
                resolve({ file: testFile, status: 'passed', duration });
            } else {
                console.log(`${colors.red}✗ ${testFile} failed (${duration}ms)${colors.reset}`);
                console.log(`${colors.red}Error output:${colors.reset}`);
                console.log(errorOutput || output);
                results.failed.push({
                    file: testFile,
                    duration: duration,
                    output: output,
                    error: errorOutput
                });
                resolve({ file: testFile, status: 'failed', duration });
            }
        });

        jest.on('error', (err) => {
            console.log(`${colors.red}Error running ${testFile}: ${err.message}${colors.reset}`);
            results.failed.push({
                file: testFile,
                error: err.message
            });
            resolve({ file: testFile, status: 'error', error: err.message });
        });
    });
}

// Run all tests sequentially
async function runAllTests() {
    console.log(`${colors.blue}════════════════════════════════════════════════════════${colors.reset}`);
    console.log(`${colors.blue}     Capsolver Node.js SDK Test Suite${colors.reset}`);
    console.log(`${colors.blue}════════════════════════════════════════════════════════${colors.reset}\n`);

    console.log(`Running ${testFiles.length} test files...\n`);

    // Run tests sequentially to avoid resource conflicts
    for (const testFile of testFiles) {
        try {
            await runTest(testFile);
        } catch (error) {
            console.error(`${colors.red}Unexpected error running ${testFile}: ${error}${colors.reset}`);
            results.failed.push({
                file: testFile,
                error: error.message
            });
        }
    }

    // Calculate total time
    results.totalTime = Date.now() - results.startTime;

    // Print summary
    printSummary();

    // Generate report file
    generateReport();

    // Exit with appropriate code
    process.exit(results.failed.length > 0 ? 1 : 0);
}

// Print test summary
function printSummary() {
    console.log(`\n${colors.blue}════════════════════════════════════════════════════════${colors.reset}`);
    console.log(`${colors.blue}                    Test Summary${colors.reset}`);
    console.log(`${colors.blue}════════════════════════════════════════════════════════${colors.reset}\n`);

    const totalTests = testFiles.length;
    const passedCount = results.passed.length;
    const failedCount = results.failed.length;
    const skippedCount = results.skipped.length;

    console.log(`Total Tests: ${totalTests}`);
    console.log(`${colors.green}Passed: ${passedCount}${colors.reset}`);
    console.log(`${colors.red}Failed: ${failedCount}${colors.reset}`);
    console.log(`${colors.yellow}Skipped: ${skippedCount}${colors.reset}`);
    console.log(`Time: ${(results.totalTime / 1000).toFixed(2)}s\n`);

    // List failed tests
    if (failedCount > 0) {
        console.log(`${colors.red}Failed Tests:${colors.reset}`);
        results.failed.forEach(test => {
            console.log(`  - ${test.file}`);
        });
        console.log();
    }

    // List skipped tests
    if (skippedCount > 0) {
        console.log(`${colors.yellow}Skipped Tests:${colors.reset}`);
        results.skipped.forEach(test => {
            console.log(`  - ${test}`);
        });
        console.log();
    }

    // Success message
    if (failedCount === 0 && skippedCount === 0) {
        console.log(`${colors.green}🎉 All tests passed successfully!${colors.reset}`);
    } else if (failedCount === 0) {
        console.log(`${colors.green}✓ All executed tests passed${colors.reset}`);
    }
}

// Generate detailed report file
function generateReport() {
    const reportPath = path.join(__dirname, 'test_report.json');

    const report = {
        timestamp: new Date().toISOString(),
        summary: {
            total: testFiles.length,
            passed: results.passed.length,
            failed: results.failed.length,
            skipped: results.skipped.length,
            duration: results.totalTime
        },
        tests: {
            passed: results.passed.map(t => ({
                file: t.file,
                duration: t.duration
            })),
            failed: results.failed.map(t => ({
                file: t.file,
                duration: t.duration,
                error: t.error
            })),
            skipped: results.skipped
        }
    };

    try {
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        console.log(`\n${colors.cyan}Report saved to: ${reportPath}${colors.reset}`);
    } catch (error) {
        console.error(`${colors.red}Failed to save report: ${error.message}${colors.reset}`);
    }
}

// Handle script termination
process.on('SIGINT', () => {
    console.log(`\n${colors.yellow}Test run interrupted${colors.reset}`);
    printSummary();
    process.exit(1);
});

// Check if Jest is installed
function checkJest() {
    try {
        require.resolve('jest');
        return true;
    } catch (e) {
        console.error(`${colors.red}Jest is not installed. Please run 'npm install' first.${colors.reset}`);
        return false;
    }
}

// Main execution
if (require.main === module) {
    if (!checkJest()) {
        process.exit(1);
    }

    runAllTests().catch(error => {
        console.error(`${colors.red}Fatal error: ${error}${colors.reset}`);
        process.exit(1);
    });
}

module.exports = {
    runAllTests,
    testFiles
};