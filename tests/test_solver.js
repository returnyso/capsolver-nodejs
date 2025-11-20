// jest is globally available, no need to import
const { Capsolver, ValidationError } = require('../lib');
const ApiClient = require('../lib/api');

jest.mock('../lib/api');

describe('Capsolver', () => {
    let solver;
    let mockApiClient;

    beforeEach(() => {
        mockApiClient = {
            createTask: jest.fn(),
            getTaskResult: jest.fn(),
            getBalance: jest.fn()
        };
        ApiClient.mockImplementation(() => mockApiClient);
        solver = new Capsolver('test-api-key');
    });

    describe('constructor', () => {
        it('should throw ValidationError if API key is not provided', () => {
            expect(() => new Capsolver('')).toThrow(ValidationError);
            expect(() => new Capsolver(null)).toThrow(ValidationError);
            expect(() => new Capsolver()).toThrow(ValidationError);
        });

        it('should initialize with default options', () => {
            const solver = new Capsolver('test-key');
            expect(solver.apiKey).toBe('test-key');
            expect(solver.defaultTimeout).toBe(120);
            expect(solver.pollingInterval).toBe(3);
            expect(solver.appId).toBe(null);
        });

        it('should accept custom options', () => {
            const solver = new Capsolver('test-key', {
                defaultTimeout: 180,
                pollingInterval: 5,
                appId: 'test-app-id'
            });
            expect(solver.defaultTimeout).toBe(180);
            expect(solver.pollingInterval).toBe(5);
            expect(solver.appId).toBe('test-app-id');
        });
    });

    describe('getBalance', () => {
        it('should return account balance', async () => {
            mockApiClient.getBalance.mockResolvedValue({ balance: 10.50 });
            const balance = await solver.getBalance();
            expect(balance).toBe(10.50);
            expect(mockApiClient.getBalance).toHaveBeenCalled();
        });
    });

    describe('solve', () => {
        it('should throw ValidationError for invalid task data', async () => {
            await expect(solver.solve(null)).rejects.toThrow(ValidationError);
            await expect(solver.solve('string')).rejects.toThrow(ValidationError);
            await expect(solver.solve({})).rejects.toThrow(ValidationError);
        });

        it('should create task and poll for result', async () => {
            mockApiClient.createTask.mockResolvedValue({ taskId: '123' });
            mockApiClient.getTaskResult
                .mockResolvedValueOnce({ status: 'processing' })
                .mockResolvedValueOnce({ status: 'ready', solution: { token: 'abc' } });

            const result = await solver.solve({ type: 'TestTask' }, 10);

            expect(result).toEqual({ token: 'abc' });
            expect(mockApiClient.createTask).toHaveBeenCalledWith({ type: 'TestTask' });
            expect(mockApiClient.getTaskResult).toHaveBeenCalledWith('123');
        });

        it('should include appId if configured', async () => {
            solver.appId = 'test-app-id';
            mockApiClient.createTask.mockResolvedValue({ taskId: '123' });
            mockApiClient.getTaskResult.mockResolvedValue({
                status: 'ready',
                solution: { token: 'abc' }
            });

            await solver.solve({ type: 'TestTask' });

            expect(mockApiClient.createTask).toHaveBeenCalledWith({
                type: 'TestTask',
                appId: 'test-app-id'
            });
        });
    });

    describe('CAPTCHA methods', () => {
        beforeEach(() => {
            solver.solve = jest.fn();
        });

        it('should call solve with correct parameters for recaptchaV2', async () => {
            await solver.recaptchaV2('https://example.com', 'site-key');
            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'ReCaptchaV2TaskProxyLess',
                    websiteURL: 'https://example.com',
                    websiteKey: 'site-key'
                },
                undefined
            );
        });

        it('should handle proxy for recaptchaV2', async () => {
            await solver.recaptchaV2('https://example.com', 'site-key', {
                proxy: 'http://user:pass@proxy.com:8080'
            });

            const callArgs = solver.solve.mock.calls[0][0];
            expect(callArgs.type).toBe('ReCaptchaV2Task');
            expect(callArgs.proxyType).toBe('http');
            expect(callArgs.proxyAddress).toBe('proxy.com');
            expect(callArgs.proxyPort).toBe(8080);
        });

        it('should call solve with correct parameters for geetest', async () => {
            await solver.geetest('https://example.com', 'gt-value', 'challenge-value');
            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'GeeTestTaskProxyLess',
                    websiteURL: 'https://example.com',
                    gt: 'gt-value',
                    challenge: 'challenge-value'
                },
                undefined
            );
        });

        it('should call solve with correct parameters for imageToText', async () => {
            await solver.imageToText('base64data');
            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'ImageToTextTask',
                    body: 'base64data'
                },
                undefined
            );
        });
    });

    describe('addProxyData', () => {
        it('should parse string proxy format', () => {
            const taskData = {};
            solver.addProxyData(taskData, 'http://user:pass@proxy.com:8080');

            expect(taskData.proxyType).toBe('http');
            expect(taskData.proxyAddress).toBe('proxy.com');
            expect(taskData.proxyPort).toBe(8080);
            expect(taskData.proxyLogin).toBe('user');
            expect(taskData.proxyPassword).toBe('pass');
        });

        it('should handle object proxy format', () => {
            const taskData = {};
            solver.addProxyData(taskData, {
                type: 'socks5',
                address: 'proxy.com',
                port: 1080,
                login: 'user',
                password: 'pass'
            });

            expect(taskData.proxyType).toBe('socks5');
            expect(taskData.proxyAddress).toBe('proxy.com');
            expect(taskData.proxyPort).toBe(1080);
            expect(taskData.proxyLogin).toBe('user');
            expect(taskData.proxyPassword).toBe('pass');
        });
    });
});