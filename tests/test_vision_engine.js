// jest is globally available, no need to import
const { Capsolver, ValidationError } = require('../lib');
const ApiClient = require('../lib/api');
const BaseCapsolverTest = require('./base_test');

jest.mock('../lib/api');

describe('VisionEngine Tests', () => {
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

    describe('visionEngine', () => {
        it('should solve basic vision engine task', async () => {
            const expectedSolution = { result: 'solved_vision_task' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.visionEngine({
                module: 'queueit',
                image: 'base64_encoded_image'
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'VisionEngine',
                {
                    module: 'queueit',
                    image: 'base64_encoded_image'
                }
            );
            baseTest.verifyPollingCalled(mockClient);
        });

        it('should solve vision engine with background image', async () => {
            const expectedSolution = { result: 'solved_with_background' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.visionEngine({
                module: 'tapswap',
                image: 'foreground_image',
                imageBackground: 'background_image',
                question: 'space_detection',
                websiteURL: 'https://example.com'
            });

            expect(result).toEqual(expectedSolution);
            baseTest.verifyTaskData(
                mockClient,
                'VisionEngine',
                {
                    module: 'tapswap',
                    image: 'foreground_image',
                    imageBackground: 'background_image',
                    question: 'space_detection',
                    websiteURL: 'https://example.com'
                }
            );
        });

        it('should handle different module types', async () => {
            const modules = ['queueit', 'hamster', 'blum', 'yescoin', 'tomarket', 'tapswap', 'pixelverse'];

            for (const module of modules) {
                jest.clearAllMocks();
                const expectedSolution = { result: `solved_${module}` };
                const mockClient = baseTest.createMockClientPolling(expectedSolution);
                ApiClient.mockImplementation(() => mockClient);
                solver = new Capsolver('test-api-key');

                const result = await solver.visionEngine({
                    module: module,
                    image: 'test_image'
                });

                expect(result).toEqual(expectedSolution);
                expect(mockClient.createTask).toHaveBeenCalledTimes(1);
                const taskData = mockClient.createTask.mock.calls[0][0];
                expect(taskData.module).toBe(module);
            }
        });

        it('should include question parameter when provided', async () => {
            const expectedSolution = { result: 'solved_with_question' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.visionEngine({
                module: 'blum',
                image: 'test_image',
                question: 'click_detection'
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.question).toBe('click_detection');
        });

        it('should include websiteURL when provided', async () => {
            const expectedSolution = { result: 'solved_with_url' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.visionEngine({
                module: 'hamster',
                image: 'test_image',
                websiteURL: 'https://game.example.com'
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.websiteURL).toBe('https://game.example.com');
        });

        it('should validate required parameters', async () => {
            await expect(solver.visionEngine({}))
                .rejects.toThrow(ValidationError);

            await expect(solver.visionEngine({ module: 'queueit' }))
                .rejects.toThrow(ValidationError);

            await expect(solver.visionEngine({ image: 'test_image' }))
                .rejects.toThrow(ValidationError);
        });

        it('should handle API errors', async () => {
            const mockClient = baseTest.createMockClientWithError('Vision Engine API Error');
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            await expect(solver.visionEngine({
                module: 'queueit',
                image: 'test_image'
            })).rejects.toThrow('Vision Engine API Error');
        });

        it('should handle timeout', async () => {
            const mockClient = baseTest.createMockClientTimeout();
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key', { defaultTimeout: 1 });

            await expect(solver.visionEngine({
                module: 'queueit',
                image: 'test_image'
            }, 1)).rejects.toThrow();
        });

        it('should support all optional parameters', async () => {
            const expectedSolution = { result: 'solved_full_params' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.visionEngine({
                module: 'yescoin',
                image: 'main_image',
                imageBackground: 'bg_image',
                question: 'find_coins',
                websiteURL: 'https://yescoin.example.com',
                customParam: 'custom_value'
            });

            expect(result).toEqual(expectedSolution);
            const taskData = mockClient.createTask.mock.calls[0][0];
            expect(taskData.module).toBe('yescoin');
            expect(taskData.image).toBe('main_image');
            expect(taskData.imageBackground).toBe('bg_image');
            expect(taskData.question).toBe('find_coins');
            expect(taskData.websiteURL).toBe('https://yescoin.example.com');
            expect(taskData.customParam).toBe('custom_value');
        });
    });

    describe('visionEngine with different response formats', () => {
        it('should handle coordinate response format', async () => {
            const expectedSolution = {
                result: {
                    x: 150,
                    y: 200,
                    width: 50,
                    height: 50
                }
            };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.visionEngine({
                module: 'hamster',
                image: 'coordinate_test'
            });

            expect(result.result).toHaveProperty('x');
            expect(result.result).toHaveProperty('y');
            expect(result.result).toHaveProperty('width');
            expect(result.result).toHaveProperty('height');
        });

        it('should handle array response format', async () => {
            const expectedSolution = {
                result: [
                    { x: 100, y: 100 },
                    { x: 200, y: 200 },
                    { x: 300, y: 300 }
                ]
            };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.visionEngine({
                module: 'blum',
                image: 'multiple_points_test'
            });

            expect(Array.isArray(result.result)).toBe(true);
            expect(result.result).toHaveLength(3);
        });

        it('should handle string response format', async () => {
            const expectedSolution = { result: 'text_detection_result' };
            const mockClient = baseTest.createMockClientPolling(expectedSolution);
            ApiClient.mockImplementation(() => mockClient);
            solver = new Capsolver('test-api-key');

            const result = await solver.visionEngine({
                module: 'tomarket',
                image: 'text_detection_test'
            });

            expect(typeof result.result).toBe('string');
            expect(result.result).toBe('text_detection_result');
        });
    });
});