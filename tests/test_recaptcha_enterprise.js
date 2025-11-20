// jest is globally available, no need to import
const { Capsolver, ValidationError } = require('../lib');
const ApiClient = require('../lib/api');
const BaseCapsolverTest = require('./base_test');

jest.mock('../lib/api');

describe('ReCAPTCHA Enterprise Tests', () => {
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

    describe('recaptchaEnterprise', () => {
        it('should solve ReCAPTCHA Enterprise task', async () => {
            const expectedSolution = {
                gRecaptchaResponse: 'enterprise_token_123',
                userAgent: 'Mozilla/5.0 Chrome/100'
            };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.recaptchaEnterprise({
                sitekey: '6Le-wvkSAAAAAPBMRTvw0Q4Muexq',
                url: 'https://example.com'
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'ReCaptchaV2EnterpriseTaskProxyLess',
                {
                    websiteURL: 'https://example.com',
                    websiteKey: '6Le-wvkSAAAAAPBMRTvw0Q4Muexq'
                }
            );
            baseTest.verifyPollingCalled(mockClient);
        });

        it('should solve ReCAPTCHA Enterprise with proxy', async () => {
            const expectedSolution = {
                gRecaptchaResponse: 'enterprise_proxy_token',
                userAgent: 'Mozilla/5.0'
            };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.recaptchaEnterprise({
                sitekey: '6Le-wvkSAAAAAPBMRTvw0Q4Muexq',
                url: 'https://example.com',
                proxy: { type: 'http', uri: 'user:pass@proxy.com:8080' }
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.type).toBe('ReCaptchaV2EnterpriseTask'); // With proxy
            expect(taskData.proxy).toBe('user:pass@proxy.com:8080');
        });

        it('should include enterprise payload when provided', async () => {
            const expectedSolution = { gRecaptchaResponse: 'enterprise_payload_token' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.recaptchaEnterprise({
                sitekey: '6Le-wvkSAAAAAPBMRTvw0Q4Muexq',
                url: 'https://example.com',
                enterprisePayload: {
                    s: 'SOME.ENCODED.PAYLOAD.DATA'
                }
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.enterprisePayload).toEqual({
                s: 'SOME.ENCODED.PAYLOAD.DATA'
            });
        });

        it('should include API domain when provided', async () => {
            const expectedSolution = { gRecaptchaResponse: 'enterprise_api_domain_token' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.recaptchaEnterprise({
                sitekey: '6Le-wvkSAAAAAPBMRTvw0Q4Muexq',
                url: 'https://example.com',
                apiDomain: 'www.recaptcha.net'
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.apiDomain).toBe('www.recaptcha.net');
        });

        it('should include cookies when provided', async () => {
            const expectedSolution = { gRecaptchaResponse: 'enterprise_cookies_token' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const cookies = [
                { name: 'session', value: 'abc123' },
                { name: 'user_id', value: '456' }
            ];

            const result = await solver.recaptchaEnterprise({
                sitekey: '6Le-wvkSAAAAAPBMRTvw0Q4Muexq',
                url: 'https://example.com',
                cookies: cookies
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.cookies).toEqual(cookies);
        });

        it('should handle all parameters combined', async () => {
            const expectedSolution = {
                gRecaptchaResponse: 'enterprise_full_params_token',
                userAgent: 'Custom User Agent'
            };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.recaptchaEnterprise({
                sitekey: '6Le-wvkSAAAAAPBMRTvw0Q4Muexq',
                url: 'https://example.com',
                proxy: { type: 'http', uri: 'proxy.com:8080' },
                enterprisePayload: { s: 'payload_data' },
                apiDomain: 'www.recaptcha.net',
                cookies: [{ name: 'test', value: 'cookie' }],
                userAgent: 'Custom User Agent',
                isInvisible: true
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.type).toBe('ReCaptchaV2EnterpriseTask');
            expect(taskData.proxy).toBe('proxy.com:8080');
            expect(taskData.enterprisePayload).toEqual({ s: 'payload_data' });
            expect(taskData.apiDomain).toBe('www.recaptcha.net');
            expect(taskData.cookies).toEqual([{ name: 'test', value: 'cookie' }]);
            expect(taskData.userAgent).toBe('Custom User Agent');
            expect(taskData.isInvisible).toBe(true);
        });

        it('should validate required parameters', async () => {
            await expect(solver.recaptchaEnterprise({}))
                .rejects.toThrow(ValidationError);

            await expect(solver.recaptchaEnterprise({ sitekey: 'test' }))
                .rejects.toThrow(ValidationError);

            await expect(solver.recaptchaEnterprise({ url: 'https://test.com' }))
                .rejects.toThrow(ValidationError);
        });

        it('should handle API errors', async () => {
            const mockClient = baseTest.createMockClientWithError('ReCAPTCHA Enterprise API Error');
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            await expect(solver.recaptchaEnterprise({
                sitekey: 'error_key',
                url: 'https://example.com'
            })).rejects.toThrow('ReCAPTCHA Enterprise API Error');
        });

        it('should handle timeout', async () => {
            const mockClient = baseTest.createMockClientTimeout();
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key', { defaultTimeout: 1 });

            await expect(solver.recaptchaEnterprise({
                sitekey: 'timeout_key',
                url: 'https://example.com'
            }, 1)).rejects.toThrow();
        });

        it('should handle different proxy types', async () => {
            const proxyTests = baseTest.getProxyTestCases();

            for (const test of proxyTests) {
                jest.clearAllMocks();
                const expectedSolution = { gRecaptchaResponse: `token_${test.name}` };
                const mockClient = baseTest.createMockClientPolling(expectedSolution);
                ApiClient.mockImplementation(() => mockClient);
                solver = new Capsolver('test-api-key');

                const result = await solver.recaptchaEnterprise({
                    sitekey: 'test_key',
                    url: 'https://example.com',
                    proxy: test.proxy
                });

                expect(result).toEqual(expectedSolution);
                const taskData = mockClient.createTask.mock.calls[0][0];
                if (test.proxy.type) {
                    expect(taskData.proxy).toBe(test.proxy.uri);
                    expect(taskData.proxyType).toBe(test.proxy.type);
                } else {
                    expect(taskData.proxy).toBe(test.proxy);
                }
            }
        });

        it('should handle complex enterprise payloads', async () => {
            const complexPayloads = [
                { s: 'simple_string' },
                { s: 'string', t: 'token', v: 'value' },
                {
                    s: 'complex_data',
                    nested: {
                        field1: 'value1',
                        field2: 123
                    }
                },
                { encoded: 'base64_encoded_data==' }
            ];

            for (const payload of complexPayloads) {
                jest.clearAllMocks();
                const expectedSolution = { gRecaptchaResponse: 'payload_token' };
                const mockClient = baseTest.createMockClientPolling(expectedSolution);
                ApiClient.mockImplementation(() => mockClient);
                solver = new Capsolver('test-api-key');

                const result = await solver.recaptchaEnterprise({
                    sitekey: 'test_key',
                    url: 'https://example.com',
                    enterprisePayload: payload
                });

                expect(result).toEqual(expectedSolution);
                const taskData = mockClient.createTask.mock.calls[0][0];
                expect(taskData.enterprisePayload).toEqual(payload);
            }
        });
    });

    describe('recaptchaEnterprise V3', () => {
        it('should solve ReCAPTCHA Enterprise V3 task', async () => {
            const expectedSolution = {
                gRecaptchaResponse: 'enterprise_v3_token',
                userAgent: 'Mozilla/5.0'
            };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.recaptchaEnterpriseV3({
                sitekey: '6Le-wvkSAAAAAPBMRTvw0Q4Muexq',
                url: 'https://example.com',
                pageAction: 'submit',
                minScore: 0.7
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.type).toBe('ReCaptchaV3EnterpriseTaskProxyLess');
            expect(taskData.pageAction).toBe('submit');
            expect(taskData.minScore).toBe(0.7);
        });

        it('should handle V3 with proxy', async () => {
            const expectedSolution = { gRecaptchaResponse: 'enterprise_v3_proxy_token' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.recaptchaEnterpriseV3({
                sitekey: '6Le-wvkSAAAAAPBMRTvw0Q4Muexq',
                url: 'https://example.com',
                pageAction: 'login',
                proxy: { type: 'http', uri: 'proxy.com:8080' }
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.type).toBe('ReCaptchaV3EnterpriseTask');
            expect(taskData.proxy).toBe('proxy.com:8080');
        });
    });
});