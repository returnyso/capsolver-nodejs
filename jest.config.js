module.exports = {
    testEnvironment: 'node',
    testMatch: [
        '**/tests/test_*.js'
    ],
    testPathIgnorePatterns: [
        '/node_modules/',
        '/tests/base_test.js',
        '/tests/run_all_tests.js'
    ],
    collectCoverage: false,
    collectCoverageFrom: [
        'lib/**/*.js',
        '!lib/version.js'
    ],
    coverageDirectory: 'coverage',
    coverageReporters: ['text', 'lcov', 'html'],
    testTimeout: 10000,
    verbose: true
};