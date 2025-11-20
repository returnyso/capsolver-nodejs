// jest is globally available, no need to import
const { Capsolver, ValidationError } = require('../lib');
const ApiClient = require('../lib/api');
const BaseCapsolverTest = require('./base_test');

jest.mock('../lib/api');

describe('Antibot Systems Tests', () => {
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

    describe('DataDome', () => {
        it('should solve DataDome slider task', async () => {
            const expectedSolution = { cookie: 'datadome=xyz123' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.datadome({
                captcha_url: 'https://geo.captcha-delivery.com/captcha/?t=fe',
                pageurl: 'https://example.com',
                userAgent: 'Mozilla/5.0 Chrome/100',
                proxy: { type: 'http', uri: 'user:pass@proxy.com:8080' }
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'DatadomeSliderTask',
                {
                    websiteURL: 'https://example.com',
                    captchaUrl: 'https://geo.captcha-delivery.com/captcha/?t=fe',
                    userAgent: 'Mozilla/5.0 Chrome/100'
                }
            );
        });

        it('should require proxy for DataDome', async () => {
            await expect(solver.datadome({
                captcha_url: 'https://geo.captcha-delivery.com/captcha/',
                pageurl: 'https://example.com',
                userAgent: 'Mozilla/5.0',
                proxy: null
            })).rejects.toThrow(ValidationError);
        });

        it('should handle DataDome with cookies', async () => {
            const expectedSolution = { cookie: 'datadome=cookie_value' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.datadome({
                captcha_url: 'https://geo.captcha-delivery.com/captcha/',
                pageurl: 'https://example.com',
                userAgent: 'Mozilla/5.0',
                proxy: { type: 'http', uri: 'proxy.com:8080' },
                cookies: [
                    { name: 'session', value: 'abc123' },
                    { name: 'user', value: 'test' }
                ]
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.cookies).toHaveLength(2);
        });
    });

    describe('Imperva', () => {
        it('should solve Imperva Reese84 task', async () => {
            const expectedSolution = { reese84: 'cookie_value_123' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.imperva({
                url: 'https://example.com',
                reese_script_url: 'https://example.com/reese-script-with-dashes.js',
                proxy: { type: 'http', uri: 'user:pass@proxy:8080' }
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'AntiImpervaTask',
                {
                    websiteURL: 'https://example.com',
                    reeseScriptURL: 'https://example.com/reese-script-with-dashes.js'
                }
            );
        });

        it('should solve Imperva UTMVC task', async () => {
            const expectedSolution = { utmvc: 'utmvc_cookie_value' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.imperva({
                url: 'https://example.com',
                script_url: 'https://example.com/_Incapsula_Resource',
                is_utmvc: true,
                cookies: [
                    { name: 'incap_ses_123', value: 'session1' },
                    { name: 'incap_ses_456', value: 'session2' }
                ]
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'AntiImpervaTaskProxyless',
                {
                    websiteURL: 'https://example.com',
                    scriptURL: 'https://example.com/_Incapsula_Resource',
                    isUtmvc: true
                }
            );
        });

        it('should solve Imperva with third-party captcha', async () => {
            const expectedSolution = { token: 'imperva_solved' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.imperva({
                url: 'https://example.com',
                html: '<html>Incapsula page content</html>',
                proxy: { type: 'http', uri: 'user:pass@proxy:8080' }
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'AntiImpervaTask',
                {
                    websiteURL: 'https://example.com',
                    html: '<html>Incapsula page content</html>'
                }
            );
        });
    });

    describe('Akamai Web', () => {
        it('should solve Akamai Web task', async () => {
            const expectedSolution = { sensor_data: 'akamai_sensor_data' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.akamaiWeb({
                url: 'https://example.com',
                abck: 'abck_cookie_value',
                bmsz: 'bmsz_cookie_value',
                script: 'akamai_script_content',
                version: '2.0',
                sensor_count: 3,
                proxy: { type: 'http', uri: 'user:pass@proxy:8080' }
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'AntiAkamaiWebTask',
                {
                    url: 'https://example.com',
                    abck: 'abck_cookie_value',
                    bmsz: 'bmsz_cookie_value',
                    script: 'akamai_script_content',
                    version: '2.0',
                    sensorCount: 3
                }
            );
        });

        it('should handle Akamai Web with different versions', async () => {
            const versions = ['1.0', '2.0', '2.1', '3.0'];

            for (const version of versions) {
                jest.clearAllMocks();
                const expectedSolution = { sensor_data: `sensor_v${version}` };
                const mockClient = baseTest.createMockClientPolling(expectedSolution);
                ApiClient.mockImplementation(() => mockClient);
                solver = new Capsolver('test-api-key');

                const result = await solver.akamaiWeb({
                    url: 'https://example.com',
                    version: version,
                    proxy: { type: 'http', uri: 'proxy:8080' }
                });

                expect(result).toEqual(expectedSolution);
                const taskData = mockClient.createTask.mock.calls[0][0];
                expect(taskData.version).toBe(version);
            }
        });
    });

    describe('ReCAPTCHA Classification', () => {
        it('should solve ReCAPTCHA Classification task', async () => {
            const expectedSolution = { answer: [0, 2, 5] };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.recaptchaClassification({
                url: 'https://example.com',
                image: 'base64_encoded_image_with_tiles',
                question: '/m/04_sv'
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'ReCaptchaV2Classification',
                {
                    websiteURL: 'https://example.com',
                    image: 'base64_encoded_image_with_tiles',
                    question: '/m/04_sv'
                }
            );
        });

        it('should handle different question codes', async () => {
            const questions = baseTest.getQuestionTestCases();

            for (const { code, description } of questions) {
                jest.clearAllMocks();
                const expectedSolution = { answer: [1, 3, 4] };
                const mockClient = baseTest.createMockClientPolling(expectedSolution);
                ApiClient.mockImplementation(() => mockClient);
                solver = new Capsolver('test-api-key');

                const result = await solver.recaptchaClassification({
                    url: 'https://test.com',
                    image: 'base64_image_data',
                    question: code
                });

                expect(result).toEqual(expectedSolution);
                const taskData = mockClient.createTask.mock.calls[0][0];
                expect(taskData.question).toBe(code);
            }
        });
    });

    describe('AWS WAF', () => {
        it('should solve AWS WAF task', async () => {
            const expectedSolution = { cookie: 'aws_waf_token=abc123' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.awsWaf({
                url: 'https://example.com',
                sitekey: 'AQIDAHjcYu...',
                iv: 'CgAHbCe2GgAAAAAj',
                context: '9BUgmlm48F92WUoqv...'
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'AntiAwsWafTaskProxyLess',
                {
                    websiteURL: 'https://example.com',
                    awsKey: 'AQIDAHjcYu...',
                    awsIv: 'CgAHbCe2GgAAAAAj',
                    awsContext: '9BUgmlm48F92WUoqv...'
                }
            );
        });

        it('should solve AWS WAF with challenge scripts', async () => {
            const expectedSolution = { cookie: 'aws_waf_token=xyz789' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.awsWaf({
                url: 'https://example.com',
                challenge_script: 'https://example.com/challenge.js',
                captcha_script: 'https://example.com/api.js'
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'AntiAwsWafTaskProxyLess',
                {
                    websiteURL: 'https://example.com',
                    awsChallengeJs: 'https://example.com/challenge.js',
                    awsApiJs: 'https://example.com/api.js'
                }
            );
        });
    });

    describe('AWS WAF Classification', () => {
        it('should solve AWS WAF Classification task', async () => {
            const expectedSolution = { answer: [0, 3, 5, 8] };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.awsWafClassification({
                images: ['img1', 'img2', 'img3', 'img4', 'img5', 'img6', 'img7', 'img8', 'img9'],
                question: 'Select all cars',
                websiteURL: 'https://example.com'
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'AwsWafClassification',
                {
                    images: ['img1', 'img2', 'img3', 'img4', 'img5', 'img6', 'img7', 'img8', 'img9'],
                    question: 'Select all cars',
                    websiteURL: 'https://example.com'
                }
            );
        });

        it('should handle AWS WAF Classification with previous solution', async () => {
            const expectedSolution = { answer: [1, 2, 7] };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.awsWafClassification({
                images: ['new_img1'],
                question: 'Select traffic lights',
                previousSolution: ['0', '2', '5']
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.previousSolution).toEqual(['0', '2', '5']);
        });
    });

    describe('Error Handling', () => {
        it('should handle API errors for antibot systems', async () => {
            const mockClient = baseTest.createMockClientWithError('Antibot System Error');
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            await expect(solver.datadome({
                captcha_url: 'https://test.com',
                pageurl: 'https://example.com',
                userAgent: 'Mozilla/5.0',
                proxy: { type: 'http', uri: 'proxy:8080' }
            })).rejects.toThrow('Antibot System Error');
        });

        it('should handle timeout for antibot systems', async () => {
            const mockClient = baseTest.createMockClientTimeout();
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key', { defaultTimeout: 1 });

            await expect(solver.imperva({
                url: 'https://example.com',
                reese_script_url: 'https://example.com/script.js',
                proxy: { type: 'http', uri: 'proxy:8080' }
            }, 1)).rejects.toThrow();
        });
    });
});