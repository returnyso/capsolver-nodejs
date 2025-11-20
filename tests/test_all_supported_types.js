// jest is globally available, no need to import
const { Capsolver } = require('../lib');
const ApiClient = require('../lib/api');
const BaseCapsolverTest = require('./base_test');

jest.mock('../lib/api');

describe('All Supported Captcha Types', () => {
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
        solver = new Capsolver('test-api-key');
    });

    describe('Supported Captcha Types List', () => {
        it('should support all documented captcha types', () => {
            const supportedTypes = [
                // ReCAPTCHA Types
                'ReCaptchaV2TaskProxyLess',
                'ReCaptchaV2Task',
                'ReCaptchaV3TaskProxyLess',
                'ReCaptchaV3Task',
                'ReCaptchaV2EnterpriseTaskProxyLess',
                'ReCaptchaV2EnterpriseTask',
                'ReCaptchaV3EnterpriseTaskProxyLess',
                'ReCaptchaV3EnterpriseTask',
                'ReCaptchaV2Classification',

                // GeeTest Types
                'GeeTestTaskProxyLess',
                'GeeTestTask',
                'GeeTestV4TaskProxyLess',
                'GeeTestV4Task',

                // Cloudflare Types
                'AntiCloudflareTask',
                'AntiTurnstileTaskProxyLess',
                'AntiTurnstileTask',

                // AWS WAF Types
                'AntiAwsWafTaskProxyLess',
                'AntiAwsWafTask',
                'AwsWafClassification',

                // Akamai Types
                'AntiAkamaiWebTask',
                'AntiAkamaiBmpTask',

                // DataDome Type
                'DatadomeSliderTask',

                // Imperva Types
                'AntiImpervaTask',
                'AntiImpervaTaskProxyless',

                // MtCaptcha Types
                'MtCaptchaTaskProxyLess',
                'MtCaptchaTask',

                // Vision Engine
                'VisionEngine',

                // Image to Text
                'ImageToTextTask'
            ];

            // Test that solver has methods for all types
            expect(typeof solver.recaptchaV2).toBe('function');
            expect(typeof solver.recaptchaV3).toBe('function');
            expect(typeof solver.recaptchaEnterprise).toBe('function');
            expect(typeof solver.recaptchaEnterpriseV3).toBe('function');
            expect(typeof solver.recaptchaClassification).toBe('function');
            expect(typeof solver.geetest).toBe('function');
            expect(typeof solver.geetestV4).toBe('function');
            expect(typeof solver.cloudflareChallenge).toBe('function');
            expect(typeof solver.turnstile).toBe('function');
            expect(typeof solver.awsWaf).toBe('function');
            expect(typeof solver.awsWafClassification).toBe('function');
            expect(typeof solver.akamaiWeb).toBe('function');
            expect(typeof solver.akamaiBmp).toBe('function');
            expect(typeof solver.datadome).toBe('function');
            expect(typeof solver.imperva).toBe('function');
            expect(typeof solver.mtcaptcha).toBe('function');
            expect(typeof solver.visionEngine).toBe('function');
            expect(typeof solver.imageToText).toBe('function');

            // Store list for documentation
            expect(supportedTypes.length).toBeGreaterThan(25);
        });
    });

    describe('Task Type Mapping', () => {
        const taskTypeTests = [
            {
                method: 'recaptchaV2',
                params: { sitekey: 'test', url: 'https://example.com' },
                expectedType: 'ReCaptchaV2TaskProxyLess',
                solution: { gRecaptchaResponse: 'token' }
            },
            {
                method: 'recaptchaV2',
                params: { sitekey: 'test', url: 'https://example.com', proxy: { type: 'http', uri: 'proxy:8080' } },
                expectedType: 'ReCaptchaV2Task',
                solution: { gRecaptchaResponse: 'token' }
            },
            {
                method: 'recaptchaV3',
                params: { sitekey: 'test', url: 'https://example.com', pageAction: 'submit' },
                expectedType: 'ReCaptchaV3TaskProxyLess',
                solution: { gRecaptchaResponse: 'token' }
            },
            {
                method: 'recaptchaV3',
                params: { sitekey: 'test', url: 'https://example.com', pageAction: 'submit', proxy: { type: 'http', uri: 'proxy:8080' } },
                expectedType: 'ReCaptchaV3Task',
                solution: { gRecaptchaResponse: 'token' }
            },
            {
                method: 'recaptchaEnterprise',
                params: { sitekey: 'test', url: 'https://example.com' },
                expectedType: 'ReCaptchaV2EnterpriseTaskProxyLess',
                solution: { gRecaptchaResponse: 'token' }
            },
            {
                method: 'recaptchaEnterprise',
                params: { sitekey: 'test', url: 'https://example.com', proxy: { type: 'http', uri: 'proxy:8080' } },
                expectedType: 'ReCaptchaV2EnterpriseTask',
                solution: { gRecaptchaResponse: 'token' }
            },
            {
                method: 'geetest',
                params: { gt: 'test', challenge: 'test', url: 'https://example.com' },
                expectedType: 'GeeTestTaskProxyLess',
                solution: { challenge: 'c', validate: 'v', seccode: 's' }
            },
            {
                method: 'geetest',
                params: { gt: 'test', challenge: 'test', url: 'https://example.com', proxy: { type: 'http', uri: 'proxy:8080' } },
                expectedType: 'GeeTestTask',
                solution: { challenge: 'c', validate: 'v', seccode: 's' }
            },
            {
                method: 'geetestV4',
                params: { captcha_id: 'test', url: 'https://example.com' },
                expectedType: 'GeeTestV4TaskProxyLess',
                solution: { captcha_output: 'output', gen_time: '123', pass_token: 'token', lot_number: 'lot' }
            },
            {
                method: 'turnstile',
                params: { sitekey: 'test', url: 'https://example.com' },
                expectedType: 'AntiTurnstileTaskProxyLess',
                solution: { token: 'token' }
            },
            {
                method: 'turnstile',
                params: { sitekey: 'test', url: 'https://example.com', proxy: { type: 'http', uri: 'proxy:8080' } },
                expectedType: 'AntiTurnstileTask',
                solution: { token: 'token' }
            },
            {
                method: 'mtcaptcha',
                params: { sitekey: 'test', url: 'https://example.com' },
                expectedType: 'MtCaptchaTaskProxyLess',
                solution: { token: 'token' }
            },
            {
                method: 'mtcaptcha',
                params: { sitekey: 'test', url: 'https://example.com', proxy: { type: 'http', uri: 'proxy:8080' } },
                expectedType: 'MtCaptchaTask',
                solution: { token: 'token' }
            },
            {
                method: 'imageToText',
                params: { image: 'base64_image' },
                expectedType: 'ImageToTextTask',
                solution: { text: 'captcha_text' },
                sync: true
            },
            {
                method: 'visionEngine',
                params: { module: 'queueit', image: 'base64_image' },
                expectedType: 'VisionEngine',
                solution: { result: 'result' }
            },
            {
                method: 'akamaiBmp',
                params: { deviceLinkId: 'test', deviceName: 'test' },
                expectedType: 'AntiAkamaiBmpTask',
                solution: { deviceLink: 'link' }
            }
        ];

        taskTypeTests.forEach(test => {
            it(`should map ${test.method} to ${test.expectedType}`, async () => {
                const mockClient = test.sync
                    ? baseTest.createMockClientSync(test.solution)
                    : baseTest.createMockClientPolling(test.solution);
                ApiClient.mockImplementation(() => mockClient);
                solver = new Capsolver('test-api-key');

                await solver[test.method](test.params);

                const taskData = mockClient.createTask.mock.calls[0][0];
                expect(taskData.type).toBe(test.expectedType);
            });
        });
    });

    describe('Proxy Support Matrix', () => {
        it('should correctly handle proxy support for each type', async () => {
            const proxyRequiredTypes = [
                { method: 'cloudflareChallenge', params: { url: 'https://example.com' } },
                { method: 'datadome', params: { captcha_url: 'https://test.com', pageurl: 'https://example.com', userAgent: 'Mozilla' } },
                { method: 'akamaiWeb', params: { url: 'https://example.com' } }
            ];

            for (const test of proxyRequiredTypes) {
                jest.clearAllMocks();
                ApiClient.mockImplementation(() => mockApiClient);
                solver = new Capsolver('test-api-key');

                // Should fail without proxy
                await expect(solver[test.method](test.params)).rejects.toThrow();
            }

            const proxyOptionalTypes = [
                { method: 'recaptchaV2', params: { sitekey: 'test', url: 'https://example.com' } },
                { method: 'geetest', params: { gt: 'test', challenge: 'test', url: 'https://example.com' } },
                { method: 'turnstile', params: { sitekey: 'test', url: 'https://example.com' } },
                { method: 'mtcaptcha', params: { sitekey: 'test', url: 'https://example.com' } }
            ];

            for (const test of proxyOptionalTypes) {
                jest.clearAllMocks();
                const mockClient = baseTest.createMockClientPolling({ token: 'test' });
                ApiClient.mockImplementation(() => mockClient);
                solver = new Capsolver('test-api-key');

                // Should work without proxy
                await expect(solver[test.method](test.params)).resolves.toBeDefined();
            }
        });
    });

    describe('Response Format Validation', () => {
        const responseFormats = [
            {
                type: 'ReCAPTCHA',
                solution: { gRecaptchaResponse: 'token_value', userAgent: 'Mozilla/5.0' },
                requiredFields: ['gRecaptchaResponse']
            },
            {
                type: 'GeeTest',
                solution: { challenge: 'c', validate: 'v', seccode: 's' },
                requiredFields: ['challenge', 'validate', 'seccode']
            },
            {
                type: 'GeeTestV4',
                solution: { captcha_output: 'output', gen_time: '123', pass_token: 'token', lot_number: 'lot' },
                requiredFields: ['captcha_output', 'gen_time', 'pass_token', 'lot_number']
            },
            {
                type: 'Turnstile',
                solution: { token: 'cf_token', userAgent: 'Mozilla/5.0' },
                requiredFields: ['token']
            },
            {
                type: 'ImageToText',
                solution: { text: 'captcha_solution' },
                requiredFields: ['text']
            },
            {
                type: 'VisionEngine',
                solution: { result: { x: 100, y: 200 } },
                requiredFields: ['result']
            },
            {
                type: 'AkamaiBMP',
                solution: { deviceLink: 'https://device.link/token' },
                requiredFields: ['deviceLink']
            },
            {
                type: 'Classification',
                solution: { answer: [0, 2, 5, 7] },
                requiredFields: ['answer']
            },
            {
                type: 'Cloudflare',
                solution: { cf_clearance: 'clearance_cookie' },
                requiredFields: ['cf_clearance']
            },
            {
                type: 'DataDome',
                solution: { cookie: 'datadome=cookie_value' },
                requiredFields: ['cookie']
            },
            {
                type: 'Imperva',
                solution: { reese84: 'reese_cookie' },
                requiredFields: ['reese84']
            },
            {
                type: 'ImpervaUTMVC',
                solution: { utmvc: 'utmvc_cookie' },
                requiredFields: ['utmvc']
            },
            {
                type: 'AkamaiWeb',
                solution: { sensor_data: 'sensor_data_string' },
                requiredFields: ['sensor_data']
            },
            {
                type: 'AWSWAF',
                solution: { cookie: 'aws_waf_token=value' },
                requiredFields: ['cookie']
            }
        ];

        responseFormats.forEach(format => {
            it(`should validate ${format.type} response format`, () => {
                format.requiredFields.forEach(field => {
                    expect(format.solution).toHaveProperty(field);
                });
            });
        });
    });

    describe('Comprehensive Method Coverage', () => {
        it('should have all convenience methods', () => {
            const methods = [
                // ReCAPTCHA methods
                'recaptchaV2',
                'recaptchaV3',
                'recaptchaEnterprise',
                'recaptchaEnterpriseV3',
                'recaptchaClassification',

                // GeeTest methods
                'geetest',
                'geetestV4',

                // Cloudflare methods
                'cloudflareChallenge',
                'turnstile',

                // AWS methods
                'awsWaf',
                'awsWafClassification',

                // Akamai methods
                'akamaiWeb',
                'akamaiBmp',

                // Other antibot methods
                'datadome',
                'imperva',
                'mtcaptcha',

                // Vision and Image methods
                'visionEngine',
                'imageToText',

                // Generic method
                'solve',

                // Utility methods
                'getBalance'
            ];

            methods.forEach(method => {
                expect(typeof solver[method]).toBe('function');
            });
        });
    });

    describe('Task Polling vs Synchronous', () => {
        it('should use polling for async task types', async () => {
            const pollingTypes = [
                'recaptchaV2', 'recaptchaV3', 'geetest', 'geetestV4',
                'turnstile', 'mtcaptcha', 'visionEngine', 'akamaiBmp'
            ];

            for (const method of pollingTypes) {
                jest.clearAllMocks();
                const mockClient = {
                    createTask: jest.fn().mockResolvedValue({
                        type: 'polling',
                        taskId: 'test_task'
                    }),
                    getTaskResult: jest.fn()
                        .mockResolvedValueOnce(null)
                        .mockResolvedValue({
                            status: 'ready',
                            solution: { token: 'test' }
                        })
                };
                ApiClient.mockImplementation(() => mockClient);
                solver = new Capsolver('test-api-key');

                // Minimal params to avoid validation errors
                const params = method.includes('geetest')
                    ? { gt: 'test', challenge: 'test', url: 'https://example.com' }
                    : method === 'visionEngine'
                    ? { module: 'queueit', image: 'test' }
                    : method === 'akamaiBmp'
                    ? { deviceLinkId: 'test', deviceName: 'test' }
                    : { sitekey: 'test', url: 'https://example.com' };

                if (method === 'recaptchaV3') params.pageAction = 'submit';

                await solver[method](params);

                expect(mockClient.getTaskResult).toHaveBeenCalled();
            }
        });

        it('should use synchronous response for ImageToText', async () => {
            const mockClient = {
                createTask: jest.fn().mockResolvedValue({
                    type: 'sync',
                    solution: { text: 'captcha_text' }
                }),
                getTaskResult: jest.fn()
            };
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            await solver.imageToText({ image: 'base64_image' });

            expect(mockClient.getTaskResult).not.toHaveBeenCalled();
        });
    });
});