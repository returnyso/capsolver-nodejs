// jest is globally available, no need to import
const { Capsolver, ValidationError } = require('../lib');
const ApiClient = require('../lib/api');
const BaseCapsolverTest = require('./base_test');

jest.mock('../lib/api');

describe('Akamai BMP Tests', () => {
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

    describe('akamaiBmp', () => {
        it('should solve Akamai BMP task', async () => {
            const expectedSolution = { deviceLink: 'https://device.link/result' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.akamaiBmp({
                deviceLinkId: 'device_link_123',
                deviceName: 'My Test Device'
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'AntiAkamaiBmpTask',
                {
                    deviceLinkId: 'device_link_123',
                    deviceName: 'My Test Device'
                }
            );
            baseTest.verifyPollingCalled(mockClient);
        });

        it('should solve Akamai BMP with all parameters', async () => {
            const expectedSolution = { deviceLink: 'https://device.link/full' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.akamaiBmp({
                deviceLinkId: 'device_link_456',
                deviceName: 'Full Test Device',
                pow: {
                    challenge: 'pow_challenge_string',
                    difficulty: 5
                },
                puzzleType: 1,
                abck: 'abck_cookie_value',
                bmsz: 'bmsz_cookie_value'
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.type).toBe('AntiAkamaiBmpTask');
            expect(taskData.deviceLinkId).toBe('device_link_456');
            expect(taskData.deviceName).toBe('Full Test Device');
            expect(taskData.pow).toEqual({
                challenge: 'pow_challenge_string',
                difficulty: 5
            });
            expect(taskData.puzzleType).toBe(1);
            expect(taskData.abck).toBe('abck_cookie_value');
            expect(taskData.bmsz).toBe('bmsz_cookie_value');
        });

        it('should handle POW (Proof of Work) parameters', async () => {
            const expectedSolution = { deviceLink: 'https://device.link/pow' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.akamaiBmp({
                deviceLinkId: 'pow_device',
                deviceName: 'POW Device',
                pow: {
                    challenge: 'complex_challenge',
                    difficulty: 10,
                    nonce: 12345
                }
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.pow.challenge).toBe('complex_challenge');
            expect(taskData.pow.difficulty).toBe(10);
            expect(taskData.pow.nonce).toBe(12345);
        });

        it('should handle different puzzle types', async () => {
            const puzzleTypes = [0, 1, 2, 3];

            for (const puzzleType of puzzleTypes) {
                jest.clearAllMocks();
                const expectedSolution = { deviceLink: `https://device.link/puzzle${puzzleType}` };
                const mockClient = baseTest.createMockClientPolling(expectedSolution);
                ApiClient.mockImplementation(() => mockClient);
                solver = new Capsolver('test-api-key');

                const result = await solver.akamaiBmp({
                    deviceLinkId: `puzzle_${puzzleType}`,
                    deviceName: `Puzzle ${puzzleType}`,
                    puzzleType: puzzleType
                });

                expect(result).toEqual(expectedSolution);
                const taskData = mockClient.createTask.mock.calls[0][0];
                expect(taskData.puzzleType).toBe(puzzleType);
            }
        });

        it('should validate required parameters', async () => {
            await expect(solver.akamaiBmp({}))
                .rejects.toThrow(ValidationError);

            await expect(solver.akamaiBmp({ deviceLinkId: 'test' }))
                .rejects.toThrow(ValidationError);

            await expect(solver.akamaiBmp({ deviceName: 'test' }))
                .rejects.toThrow(ValidationError);
        });

        it('should handle API errors', async () => {
            const mockClient = baseTest.createMockClientWithError('Akamai BMP API Error');
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            await expect(solver.akamaiBmp({
                deviceLinkId: 'error_device',
                deviceName: 'Error Device'
            })).rejects.toThrow('Akamai BMP API Error');
        });

        it('should handle timeout', async () => {
            const mockClient = baseTest.createMockClientTimeout();
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key', { defaultTimeout: 1 });

            await expect(solver.akamaiBmp({
                deviceLinkId: 'timeout_device',
                deviceName: 'Timeout Device'
            }, 1)).rejects.toThrow();
        });

        it('should handle cookies parameters', async () => {
            const expectedSolution = { deviceLink: 'https://device.link/cookies' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.akamaiBmp({
                deviceLinkId: 'cookie_device',
                deviceName: 'Cookie Device',
                abck: 'complex_abck_cookie_value_with_special_chars',
                bmsz: 'complex_bmsz_cookie_value_with_special_chars'
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.abck).toBe('complex_abck_cookie_value_with_special_chars');
            expect(taskData.bmsz).toBe('complex_bmsz_cookie_value_with_special_chars');
        });

        it('should handle device names with special characters', async () => {
            const specialNames = [
                'Device with spaces',
                'Device-with-dashes',
                'Device_with_underscores',
                'Device.with.dots',
                'Device@Special#Chars',
                'Устройство' // Unicode characters
            ];

            for (const deviceName of specialNames) {
                jest.clearAllMocks();
                const expectedSolution = { deviceLink: 'https://device.link/special' };
                const mockClient = baseTest.createMockClientPolling(expectedSolution);
                ApiClient.mockImplementation(() => mockClient);
                solver = new Capsolver('test-api-key');

                const result = await solver.akamaiBmp({
                    deviceLinkId: 'special_device',
                    deviceName: deviceName
                });

                expect(result).toEqual(expectedSolution);
                const taskData = mockClient.createTask.mock.calls[0][0];
                expect(taskData.deviceName).toBe(deviceName);
            }
        });

        it('should pass through custom parameters', async () => {
            const expectedSolution = { deviceLink: 'https://device.link/custom' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.akamaiBmp({
                deviceLinkId: 'custom_device',
                deviceName: 'Custom Device',
                customParam1: 'value1',
                customParam2: 'value2',
                extraData: { nested: 'data' }
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.customParam1).toBe('value1');
            expect(taskData.customParam2).toBe('value2');
            expect(taskData.extraData).toEqual({ nested: 'data' });
        });
    });

    describe('akamaiBmp response handling', () => {
        it('should handle successful response with device link', async () => {
            const expectedSolution = {
                deviceLink: 'https://device-link.akamai.com/token/abc123',
                status: 'success'
            };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.akamaiBmp({
                deviceLinkId: 'success_device',
                deviceName: 'Success Device'
            });

            expect(result.deviceLink).toContain('https://device-link.akamai.com');
            expect(result.status).toBe('success');
        });

        it('should handle response with additional metadata', async () => {
            const expectedSolution = {
                deviceLink: 'https://device.link/metadata',
                metadata: {
                    timestamp: '2024-01-01T00:00:00Z',
                    region: 'US-EAST',
                    validFor: 3600
                }
            };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.akamaiBmp({
                deviceLinkId: 'metadata_device',
                deviceName: 'Metadata Device'
            });

            expect(result.deviceLink).toBe('https://device.link/metadata');
            expect(result.metadata).toBeDefined();
            expect(result.metadata.timestamp).toBe('2024-01-01T00:00:00Z');
            expect(result.metadata.region).toBe('US-EAST');
            expect(result.metadata.validFor).toBe(3600);
        });
    });
});