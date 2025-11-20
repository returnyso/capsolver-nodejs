// jest is globally available, no need to import
const { Capsolver } = require('../lib');

describe('AWS WAF Methods', () => {
    let solver;

    beforeEach(() => {
        solver = new Capsolver('test-api-key');
        solver.solve = jest.fn();
    });

    describe('awsWaf', () => {
        it('should create AwsWafTask', async () => {
            await solver.awsWaf(
                'https://example.com',
                'context-value',
                'iv-value'
            );

            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'AwsWafTask',
                    websiteURL: 'https://example.com',
                    context: 'context-value',
                    iv: 'iv-value'
                },
                undefined
            );
        });

        it('should pass additional AWS WAF options', async () => {
            await solver.awsWaf(
                'https://example.com',
                'context-value',
                'iv-value',
                {
                    challengeScript: 'https://example.com/challenge.js',
                    captchaScript: 'https://example.com/captcha.js',
                    timeout: 90
                }
            );

            const callArgs = solver.solve.mock.calls[0];
            expect(callArgs[0].challengeScript).toBe('https://example.com/challenge.js');
            expect(callArgs[0].captchaScript).toBe('https://example.com/captcha.js');
            expect(callArgs[1]).toBe(90);
        });

        it('should support proxy configuration', async () => {
            await solver.awsWaf(
                'https://example.com',
                'context-value',
                'iv-value',
                {
                    proxy: 'http://user:pass@proxy.com:8080'
                }
            );

            const callArgs = solver.solve.mock.calls[0][0];
            expect(callArgs.proxyType).toBe('http');
            expect(callArgs.proxyAddress).toBe('proxy.com');
            expect(callArgs.proxyPort).toBe(8080);
            expect(callArgs.proxyLogin).toBe('user');
            expect(callArgs.proxyPassword).toBe('pass');
        });
    });

    describe('awsWafClassification', () => {
        it('should create AwsWafClassification task', async () => {
            const images = ['image1', 'image2', 'image3'];
            await solver.awsWafClassification(images, 'Select all traffic lights');

            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'AwsWafClassification',
                    images: images,
                    question: 'Select all traffic lights'
                },
                undefined
            );
        });

        it('should handle timeout option', async () => {
            const images = ['image1'];
            await solver.awsWafClassification(images, 'Select cars', {
                timeout: 45
            });

            expect(solver.solve).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: 'AwsWafClassification',
                    images: images,
                    question: 'Select cars'
                }),
                45
            );
        });
    });
});