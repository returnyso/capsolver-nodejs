// jest is globally available, no need to import
const { Capsolver } = require('../lib');

describe('All CAPTCHA Types Integration', () => {
    let solver;

    beforeEach(() => {
        solver = new Capsolver('test-api-key');
        solver.solve = jest.fn().mockResolvedValue({ token: 'test-token' });
    });

    const captchaTypes = [
        {
            name: 'ReCAPTCHA v2',
            method: 'recaptchaV2',
            args: ['https://example.com', 'site-key'],
            expectedType: 'ReCaptchaV2TaskProxyless'
        },
        {
            name: 'ReCAPTCHA v3',
            method: 'recaptchaV3',
            args: ['https://example.com', 'site-key'],
            expectedType: 'ReCaptchaV3TaskProxyless'
        },
        {
            name: 'ReCAPTCHA Enterprise',
            method: 'recaptchaEnterprise',
            args: ['https://example.com', 'site-key'],
            expectedType: 'ReCaptchaEnterpriseTaskProxyless'
        },
        {
            name: 'ReCAPTCHA Classification',
            method: 'recaptchaClassification',
            args: ['Select all images with cars'],
            expectedType: 'ReCaptchaClassification'
        },
        {
            name: 'GeeTest v3',
            method: 'geetest',
            args: ['https://example.com', 'gt', 'challenge'],
            expectedType: 'GeeTestTaskProxyless'
        },
        {
            name: 'GeeTest v4',
            method: 'geetestV4',
            args: ['https://example.com', 'captcha-id'],
            expectedType: 'GeeTestV4TaskProxyless'
        },
        {
            name: 'Image to Text',
            method: 'imageToText',
            args: ['base64image'],
            expectedType: 'ImageToTextTask'
        },
        {
            name: 'MTCaptcha',
            method: 'mtcaptcha',
            args: ['https://example.com', 'site-key'],
            expectedType: 'MtCaptchaTaskProxyless'
        },
        {
            name: 'DataDome',
            method: 'datadome',
            args: ['https://example.com', 'User-Agent', 'captcha-url'],
            expectedType: 'DataDomeSliderTask'
        },
        {
            name: 'Cloudflare Turnstile',
            method: 'cloudflareTurnstile',
            args: ['https://example.com', 'site-key'],
            expectedType: 'CloudflareTurnstileTaskProxyless'
        },
        {
            name: 'Cloudflare Challenge',
            method: 'cloudflareChallenge',
            args: ['https://example.com', 'User-Agent'],
            expectedType: 'CloudflareTask'
        },
        {
            name: 'AWS WAF',
            method: 'awsWaf',
            args: ['https://example.com', 'context', 'iv'],
            expectedType: 'AwsWafTask'
        },
        {
            name: 'AWS WAF Classification',
            method: 'awsWafClassification',
            args: [['image1', 'image2'], 'Select traffic lights'],
            expectedType: 'AwsWafClassification'
        },
        {
            name: 'Akamai Web',
            method: 'akamaiWeb',
            args: ['https://example.com', 'User-Agent'],
            expectedType: 'AkamaiWebTask'
        },
        {
            name: 'Akamai BMP',
            method: 'akamaiBmp',
            args: ['https://example.com', 'User-Agent'],
            expectedType: 'AkamaiBMPTask'
        },
        {
            name: 'Imperva/Incapsula',
            method: 'impervaCaptcha',
            args: ['https://example.com', 'User-Agent'],
            expectedType: 'ImpervaTask'
        },
        {
            name: 'Vision Engine',
            method: 'visionEngine',
            args: ['https://example.com', 'template-name'],
            expectedType: 'VisionEngineTask'
        }
    ];

    describe('CAPTCHA method availability', () => {
        it('should have all CAPTCHA methods defined', () => {
            captchaTypes.forEach(captcha => {
                expect(typeof solver[captcha.method]).toBe('function');
            });
        });
    });

    describe('CAPTCHA task creation', () => {
        captchaTypes.forEach(captcha => {
            it(`should create correct task for ${captcha.name}`, async () => {
                await solver[captcha.method](...captcha.args);

                expect(solver.solve).toHaveBeenCalled();
                const taskData = solver.solve.mock.calls[0][0];
                expect(taskData.type).toBe(captcha.expectedType);
            });
        });
    });

    describe('Proxy support', () => {
        const proxySupported = [
            'recaptchaV2', 'recaptchaV3', 'recaptchaEnterprise',
            'geetest', 'geetestV4', 'mtcaptcha', 'datadome',
            'cloudflareTurnstile', 'cloudflareChallenge',
            'awsWaf', 'akamaiWeb', 'akamaiBmp', 'impervaCaptcha'
        ];

        proxySupported.forEach(method => {
            it(`${method} should support proxy configuration`, async () => {
                const captcha = captchaTypes.find(c => c.method === method);
                const args = [...captcha.args, { proxy: 'http://proxy.com:8080' }];

                await solver[method](...args);

                const taskData = solver.solve.mock.calls[0][0];
                expect(taskData.type).toContain('Task');
                expect(taskData.proxyType).toBe('http');
            });
        });
    });

    describe('Timeout handling', () => {
        captchaTypes.forEach(captcha => {
            it(`${captcha.name} should accept timeout option`, async () => {
                const args = [...captcha.args];
                if (args.length === captcha.args.length) {
                    args.push({ timeout: 90 });
                } else {
                    args[args.length - 1] = { ...args[args.length - 1], timeout: 90 };
                }

                await solver[captcha.method](...args);

                expect(solver.solve).toHaveBeenCalledWith(
                    expect.any(Object),
                    90
                );
            });
        });
    });
});