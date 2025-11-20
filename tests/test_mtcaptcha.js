// jest is globally available, no need to import
const { Capsolver } = require('../lib');

describe('MTCaptcha', () => {
    let solver;

    beforeEach(() => {
        solver = new Capsolver('test-api-key');
        solver.solve = jest.fn();
    });

    describe('mtcaptcha', () => {
        it('should create proxyless task by default', async () => {
            await solver.mtcaptcha('https://example.com', 'MTPublic-key');

            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'MtCaptchaTaskProxyless',
                    websiteURL: 'https://example.com',
                    websiteKey: 'MTPublic-key'
                },
                undefined
            );
        });

        it('should create proxy task when proxy is provided', async () => {
            await solver.mtcaptcha('https://example.com', 'MTPublic-key', {
                proxy: {
                    type: 'socks5',
                    address: 'proxy.com',
                    port: 1080,
                    login: 'user',
                    password: 'pass'
                }
            });

            const callArgs = solver.solve.mock.calls[0][0];
            expect(callArgs.type).toBe('MtCaptchaTask');
            expect(callArgs.proxyType).toBe('socks5');
            expect(callArgs.proxyAddress).toBe('proxy.com');
            expect(callArgs.proxyPort).toBe(1080);
            expect(callArgs.proxyLogin).toBe('user');
            expect(callArgs.proxyPassword).toBe('pass');
        });

        it('should handle timeout option', async () => {
            await solver.mtcaptcha('https://example.com', 'MTPublic-key', {
                timeout: 60
            });

            expect(solver.solve).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: 'MtCaptchaTaskProxyless',
                    websiteURL: 'https://example.com',
                    websiteKey: 'MTPublic-key'
                }),
                60
            );
        });
    });
});