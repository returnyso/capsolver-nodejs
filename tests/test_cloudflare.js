// jest is globally available, no need to import
const { Capsolver } = require('../lib');

describe('Cloudflare Methods', () => {
    let solver;

    beforeEach(() => {
        solver = new Capsolver('test-api-key');
        solver.solve = jest.fn();
    });

    describe('cloudflareTurnstile', () => {
        it('should create proxyless task by default', async () => {
            await solver.cloudflareTurnstile('https://example.com', 'site-key');

            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'CloudflareTurnstileTaskProxyless',
                    websiteURL: 'https://example.com',
                    websiteKey: 'site-key'
                },
                undefined
            );
        });

        it('should create proxy task when proxy is provided', async () => {
            await solver.cloudflareTurnstile('https://example.com', 'site-key', {
                proxy: {
                    type: 'http',
                    address: 'proxy.com',
                    port: 8080,
                    login: 'user',
                    password: 'pass'
                }
            });

            const callArgs = solver.solve.mock.calls[0][0];
            expect(callArgs.type).toBe('CloudflareTurnstileTask');
            expect(callArgs.proxyType).toBe('http');
            expect(callArgs.proxyAddress).toBe('proxy.com');
            expect(callArgs.proxyPort).toBe(8080);
            expect(callArgs.proxyLogin).toBe('user');
            expect(callArgs.proxyPassword).toBe('pass');
        });

        it('should pass additional Turnstile options', async () => {
            await solver.cloudflareTurnstile('https://example.com', 'site-key', {
                action: 'login',
                cdata: 'custom-data',
                timeout: 120
            });

            const callArgs = solver.solve.mock.calls[0];
            expect(callArgs[0].action).toBe('login');
            expect(callArgs[0].cdata).toBe('custom-data');
            expect(callArgs[1]).toBe(120);
        });
    });

    describe('cloudflareChallenge', () => {
        it('should create CloudflareTask', async () => {
            await solver.cloudflareChallenge(
                'https://example.com',
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
            );

            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'CloudflareTask',
                    websiteURL: 'https://example.com',
                    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
                },
                undefined
            );
        });

        it('should require proxy for Cloudflare Challenge', async () => {
            await solver.cloudflareChallenge(
                'https://example.com',
                'Mozilla/5.0',
                {
                    proxy: 'http://proxy.com:8080'
                }
            );

            const callArgs = solver.solve.mock.calls[0][0];
            expect(callArgs.proxyType).toBe('http');
            expect(callArgs.proxyAddress).toBe('proxy.com');
            expect(callArgs.proxyPort).toBe(8080);
        });

        it('should pass additional challenge options', async () => {
            await solver.cloudflareChallenge(
                'https://example.com',
                'Mozilla/5.0',
                {
                    html: '<html>...</html>',
                    timeout: 180
                }
            );

            const callArgs = solver.solve.mock.calls[0];
            expect(callArgs[0].html).toBe('<html>...</html>');
            expect(callArgs[1]).toBe(180);
        });
    });
});