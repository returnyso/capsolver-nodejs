// jest is globally available, no need to import
const { Capsolver, ValidationError } = require('../lib');
const ApiClient = require('../lib/api');
const BaseCapsolverTest = require('./base_test');

jest.mock('../lib/api');

describe('App ID Tests', () => {
    let solver;
    let mockApiClient;
    const baseTest = new BaseCapsolverTest();

    beforeEach(() => {
        jest.clearAllMocks();
        mockApiClient = {
            createTask: jest.fn(),
            getTaskResult: jest.fn()
        };
        ApiClient.mockImplementation(() => mockApiClient);
    });

    describe('constructor with appId', () => {
        it('should accept appId in constructor', () => {
            const solver = new Capsolver('test-api-key', { appId: 'test-app-id' });
            expect(solver.appId).toBe('test-app-id');
        });

        it('should use appId in all requests', async () => {
            const expectedSolution = { gRecaptchaResponse: 'test_token' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);

            const solver = new Capsolver('test-api-key', { appId: 'my-app-id' });

            await solver.recaptchaV2({
                sitekey: 'test_key',
                url: 'https://example.com'
            });

            expect(mockClient.createTask).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: 'ReCaptchaV2TaskProxyLess',
                    appId: 'my-app-id'
                })
            );
        });

        it('should work without appId', async () => {
            const expectedSolution = { gRecaptchaResponse: 'test_token' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);

            const solver = new Capsolver('test-api-key');

            await solver.recaptchaV2({
                sitekey: 'test_key',
                url: 'https://example.com'
            });

            expect(mockClient.createTask).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: 'ReCaptchaV2TaskProxyLess'
                })
            );
        });
    });

    describe('appId with different task types', () => {
        it('should include appId in ReCAPTCHA V2 tasks', async () => {
            const expectedSolution = { gRecaptchaResponse: 'v2_token' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);

            const solver = new Capsolver('test-api-key', { appId: 'recaptcha-app' });

            await solver.recaptchaV2({
                sitekey: 'test_key',
                url: 'https://example.com'
            });

            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.appId).toBe('recaptcha-app');
            expect(taskData.type).toBe('ReCaptchaV2TaskProxyLess');
        });

        it('should include appId in GeeTest tasks', async () => {
            const expectedSolution = {
                challenge: 'test_challenge',
                validate: 'test_validate',
                seccode: 'test_seccode'
            };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);

            const solver = new Capsolver('test-api-key', { appId: 'geetest-app' });

            await solver.geetest({
                gt: 'test_gt',
                challenge: 'test_challenge',
                url: 'https://example.com'
            });

            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.appId).toBe('geetest-app');
            expect(taskData.type).toBe('GeeTestTaskProxyLess');
        });

        it('should include appId in image to text tasks', async () => {
            const expectedSolution = { text: 'captcha_solution' };
            const mockClient = baseTest.createMockClientSync(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);

            const solver = new Capsolver('test-api-key', { appId: 'image-app' });

            await solver.imageToText({
                image: 'base64_image_data'
            });

            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.appId).toBe('image-app');
            expect(taskData.type).toBe('ImageToTextTask');
        });

        it('should include appId in Cloudflare tasks', async () => {
            const expectedSolution = { cf_clearance: 'cloudflare_cookie' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);

            const solver = new Capsolver('test-api-key', { appId: 'cloudflare-app' });

            await solver.cloudflareChallenge({
                url: 'https://example.com',
                proxy: { type: 'http', uri: 'proxy:8080' },
                userAgent: 'Mozilla/5.0'
            });

            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.appId).toBe('cloudflare-app');
            expect(taskData.type).toBe('AntiCloudflareTask');
        });

        it('should include appId in AWS WAF tasks', async () => {
            const expectedSolution = { cookie: 'aws_waf_token' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);

            const solver = new Capsolver('test-api-key', { appId: 'aws-app' });

            await solver.awsWaf({
                url: 'https://example.com',
                sitekey: 'test_key',
                iv: 'test_iv',
                context: 'test_context'
            });

            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.appId).toBe('aws-app');
            expect(taskData.type).toBe('AntiAwsWafTaskProxyLess');
        });
    });

    describe('appId validation', () => {
        it('should accept valid appId strings', () => {
            const validAppIds = [
                'simple-app',
                'app_with_underscores',
                'app.with.dots',
                'APP123',
                '12345',
                'very-long-app-id-string-that-is-still-valid'
            ];

            validAppIds.forEach(id => {
                const solver = new Capsolver('test-api-key', { appId: id });
                expect(solver.appId).toBe(id);
            });
        });

        it('should handle empty appId', () => {
            const solver = new Capsolver('test-api-key', { appId: '' });
            expect(solver.appId).toBe(null);
        });

        it('should handle undefined appId', () => {
            const solver = new Capsolver('test-api-key', { appId: undefined });
            expect(solver.appId).toBe(null);
        });

        it('should handle null appId', () => {
            const solver = new Capsolver('test-api-key', { appId: null });
            expect(solver.appId).toBe(null);
        });
    });

    describe('appId with solve method', () => {
        it('should pass appId when using generic solve method', async () => {
            const expectedSolution = { token: 'generic_token' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);

            const solver = new Capsolver('test-api-key', { appId: 'generic-app' });

            await solver.solve({
                type: 'CustomTask',
                websiteURL: 'https://example.com'
            });

            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.appId).toBe('generic-app');
            expect(taskData.type).toBe('CustomTask');
        });

        it('should allow overriding appId in solve method', async () => {
            const expectedSolution = { token: 'override_token' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);

            const solver = new Capsolver('test-api-key', { appId: 'default-app' });

            await solver.solve({
                type: 'CustomTask',
                websiteURL: 'https://example.com',
                appId: 'override-app'
            });

            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.appId).toBe('override-app');
        });
    });

    describe('appId with multiple instances', () => {
        it('should maintain separate appIds for different solver instances', async () => {
            const mockClient1 = baseTest.createMockClientPolling({ token: 'token1' });
            const mockClient2 = baseTest.createMockClientPolling({ token: 'token2' });

            let callCount = 0;
            ApiClient.mockImplementation(() => {
                return callCount++ === 0 ? mockClient1 : mockClient2;
            });

            const solver1 = new Capsolver('key1', { appId: 'app1' });
            const solver2 = new Capsolver('key2', { appId: 'app2' });

            await solver1.recaptchaV2({
                sitekey: 'test_key',
                url: 'https://example.com'
            });

            await solver2.recaptchaV2({
                sitekey: 'test_key',
                url: 'https://example.com'
            });

            const [appId1] = mockClient1.createTask.mock.calls[0];
            const [appId2] = mockClient2.createTask.mock.calls[0];

            expect(appId1).toBe('app1');
            expect(appId2).toBe('app2');
        });
    });

    describe('appId with balance check', () => {
        it('should not affect balance check', async () => {
            const mockClient = {
                getBalance: jest.fn().mockResolvedValue({ balance: 10.50 })
            };
            ApiClient.mockImplementation(() => mockClient);

            const solver = new Capsolver('test-api-key', { appId: 'balance-app' });

            const result = await solver.getBalance();

            expect(result).toBe(10.50);
            expect(mockClient.getBalance).toHaveBeenCalledTimes(1);
            // Balance check doesn't use appId
        });
    });

    describe('appId error handling', () => {
        it('should handle API errors with appId', async () => {
            const mockClient = baseTest.createMockClientWithError('API Error with AppID');
            ApiClient.mockImplementation(() => mockClient);

            const solver = new Capsolver('test-api-key', { appId: 'error-app' });

            await expect(solver.recaptchaV2({
                sitekey: 'test_key',
                url: 'https://example.com'
            })).rejects.toThrow('API Error with AppID');
        });

        it('should handle timeout with appId', async () => {
            const mockClient = baseTest.createMockClientTimeout();
            ApiClient.mockImplementation(() => mockClient);

            const solver = new Capsolver('test-api-key', {
                appId: 'timeout-app',
                defaultTimeout: 1
            });

            await expect(solver.recaptchaV2({
                sitekey: 'test_key',
                url: 'https://example.com'
            }, 1)).rejects.toThrow();
        });
    });
});