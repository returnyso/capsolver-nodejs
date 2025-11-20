// jest is globally available, no need to import
const { Capsolver } = require('../lib');

describe('ReCAPTCHA Methods', () => {
    let solver;

    beforeEach(() => {
        solver = new Capsolver('test-api-key');
        solver.solve = jest.fn();
    });

    describe('recaptchaV2', () => {
        it('should create proxyless task by default', async () => {
            await solver.recaptchaV2('https://example.com', 'site-key');

            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'ReCaptchaV2TaskProxyless',
                    websiteURL: 'https://example.com',
                    websiteKey: 'site-key'
                },
                undefined
            );
        });

        it('should create proxy task when proxy is provided', async () => {
            await solver.recaptchaV2('https://example.com', 'site-key', {
                proxy: {
                    type: 'http',
                    address: 'proxy.com',
                    port: 8080
                }
            });

            const callArgs = solver.solve.mock.calls[0][0];
            expect(callArgs.type).toBe('ReCaptchaV2Task');
            expect(callArgs.proxyType).toBe('http');
        });

        it('should pass additional options', async () => {
            await solver.recaptchaV2('https://example.com', 'site-key', {
                isInvisible: true,
                userAgent: 'Mozilla/5.0',
                timeout: 90
            });

            const callArgs = solver.solve.mock.calls[0];
            expect(callArgs[0].isInvisible).toBe(true);
            expect(callArgs[0].userAgent).toBe('Mozilla/5.0');
            expect(callArgs[1]).toBe(90);
        });
    });

    describe('recaptchaV3', () => {
        it('should include default parameters', async () => {
            await solver.recaptchaV3('https://example.com', 'site-key');

            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'ReCaptchaV3TaskProxyless',
                    websiteURL: 'https://example.com',
                    websiteKey: 'site-key',
                    pageAction: 'submit',
                    minScore: 0.7
                },
                undefined
            );
        });

        it('should allow custom pageAction and minScore', async () => {
            await solver.recaptchaV3('https://example.com', 'site-key', {
                pageAction: 'login',
                minScore: 0.9
            });

            const callArgs = solver.solve.mock.calls[0][0];
            expect(callArgs.pageAction).toBe('login');
            expect(callArgs.minScore).toBe(0.9);
        });
    });

    describe('recaptchaEnterprise', () => {
        it('should create enterprise task', async () => {
            await solver.recaptchaEnterprise('https://example.com', 'site-key');

            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'ReCaptchaEnterpriseTaskProxyless',
                    websiteURL: 'https://example.com',
                    websiteKey: 'site-key'
                },
                undefined
            );
        });

        it('should pass enterprise-specific options', async () => {
            await solver.recaptchaEnterprise('https://example.com', 'site-key', {
                pageAction: 'login',
                apiDomain: 'recaptcha.net',
                enterprisePayload: { s: 'payload' }
            });

            const callArgs = solver.solve.mock.calls[0][0];
            expect(callArgs.pageAction).toBe('login');
            expect(callArgs.apiDomain).toBe('recaptcha.net');
            expect(callArgs.enterprisePayload).toEqual({ s: 'payload' });
        });
    });

    describe('recaptchaClassification', () => {
        it('should create classification task', async () => {
            await solver.recaptchaClassification('Select all images with cars');

            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'ReCaptchaClassification',
                    question: 'Select all images with cars'
                },
                undefined
            );
        });

        it('should pass additional classification options', async () => {
            await solver.recaptchaClassification('Select all traffic lights', {
                images: ['image1.jpg', 'image2.jpg'],
                timeout: 45
            });

            const callArgs = solver.solve.mock.calls[0];
            expect(callArgs[0].images).toEqual(['image1.jpg', 'image2.jpg']);
            expect(callArgs[1]).toBe(45);
        });
    });
});