// jest is globally available, no need to import
const { Capsolver } = require('../lib');

describe('GeeTest Methods', () => {
    let solver;

    beforeEach(() => {
        solver = new Capsolver('test-api-key');
        solver.solve = jest.fn();
    });

    describe('geetest (v3)', () => {
        it('should create proxyless task by default', async () => {
            await solver.geetest(
                'https://example.com',
                'gt-value',
                'challenge-value'
            );

            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'GeeTestTaskProxyless',
                    websiteURL: 'https://example.com',
                    gt: 'gt-value',
                    challenge: 'challenge-value'
                },
                undefined
            );
        });

        it('should create proxy task when proxy is provided', async () => {
            await solver.geetest(
                'https://example.com',
                'gt-value',
                'challenge-value',
                {
                    proxy: {
                        type: 'socks5',
                        address: 'proxy.com',
                        port: 1080
                    }
                }
            );

            const callArgs = solver.solve.mock.calls[0][0];
            expect(callArgs.type).toBe('GeeTestTask');
            expect(callArgs.proxyType).toBe('socks5');
            expect(callArgs.proxyAddress).toBe('proxy.com');
            expect(callArgs.proxyPort).toBe(1080);
        });

        it('should pass additional GeeTest v3 options', async () => {
            await solver.geetest(
                'https://example.com',
                'gt-value',
                'challenge-value',
                {
                    geetestApiServerSubdomain: 'api-na.geetest.com',
                    userAgent: 'Mozilla/5.0',
                    timeout: 60
                }
            );

            const callArgs = solver.solve.mock.calls[0];
            expect(callArgs[0].geetestApiServerSubdomain).toBe('api-na.geetest.com');
            expect(callArgs[0].userAgent).toBe('Mozilla/5.0');
            expect(callArgs[1]).toBe(60);
        });
    });

    describe('geetestV4', () => {
        it('should create proxyless task by default', async () => {
            await solver.geetestV4(
                'https://example.com',
                'captcha-id-value'
            );

            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'GeeTestV4TaskProxyless',
                    websiteURL: 'https://example.com',
                    captchaId: 'captcha-id-value'
                },
                undefined
            );
        });

        it('should create proxy task when proxy is provided', async () => {
            await solver.geetestV4(
                'https://example.com',
                'captcha-id-value',
                {
                    proxy: 'http://user:pass@proxy.com:8080'
                }
            );

            const callArgs = solver.solve.mock.calls[0][0];
            expect(callArgs.type).toBe('GeeTestV4Task');
            expect(callArgs.proxyType).toBe('http');
            expect(callArgs.proxyLogin).toBe('user');
            expect(callArgs.proxyPassword).toBe('pass');
        });

        it('should pass additional GeeTest v4 options', async () => {
            await solver.geetestV4(
                'https://example.com',
                'captcha-id-value',
                {
                    geetestApiServerSubdomain: 'api.geetest.com',
                    userAgent: 'Custom User Agent',
                    timeout: 90
                }
            );

            const callArgs = solver.solve.mock.calls[0];
            expect(callArgs[0].geetestApiServerSubdomain).toBe('api.geetest.com');
            expect(callArgs[0].userAgent).toBe('Custom User Agent');
            expect(callArgs[1]).toBe(90);
        });
    });
});