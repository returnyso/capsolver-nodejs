// jest is globally available, no need to import
const ApiClient = require('../lib/api');

class BaseCapsolverTest {
    constructor() {
        this.mockApiClient = null;
        this.solver = null;
    }

    /**
     * Create a mock client with polling behavior
     * @param {Object} solution - The expected solution to return
     * @param {string} taskId - The task ID to use
     * @returns {Object} Mock API client
     */
    createMockClientPolling(solution = {}, taskId = 'test_task_id') {
        const mockClient = {
            createTask: jest.fn().mockResolvedValue({
                type: 'polling',
                taskId: taskId
            }),
            getTaskResult: jest.fn()
                .mockResolvedValueOnce(null) // First call - not ready
                .mockResolvedValueOnce(null) // Second call - still not ready
                .mockResolvedValue({
                    status: 'ready',
                    solution: solution
                }),
            getBalance: jest.fn()
        };
        return mockClient;
    }

    /**
     * Create a mock client for synchronous tasks
     * @param {Object} solution - The expected solution to return
     * @returns {Object} Mock API client
     */
    createMockClientSync(solution = {}) {
        const mockClient = {
            createTask: jest.fn().mockResolvedValue({
                type: 'sync',
                solution: solution
            }),
            getTaskResult: jest.fn(),
            getBalance: jest.fn()
        };
        return mockClient;
    }

    /**
     * Verify that the task data was sent correctly
     * @param {Object} mockClient - The mock client to verify
     * @param {string} expectedType - Expected task type
     * @param {Object} expectedData - Expected additional task data
     */
    verifyTaskData(mockClient, expectedType, expectedData = {}) {
        expect(mockClient.createTask).toHaveBeenCalledTimes(1);
        const taskData = mockClient.createTask.mock.calls[0][0];

        expect(taskData.type).toBe(expectedType);

        // Verify additional expected data
        Object.keys(expectedData).forEach(key => {
            expect(taskData[key]).toBe(expectedData[key]);
        });
    }

    /**
     * Verify that polling was called the expected number of times
     * @param {Object} mockClient - The mock client to verify
     * @param {number} minCalls - Minimum expected polling calls (default: 3)
     */
    verifyPollingCalled(mockClient, minCalls = 3) {
        expect(mockClient.getTaskResult.mock.calls.length).toBeGreaterThanOrEqual(minCalls);
    }

    /**
     * Create a mock client that will fail
     * @param {string} errorMessage - Error message to use
     * @returns {Object} Mock API client that throws error
     */
    createMockClientWithError(errorMessage = 'API Error') {
        const mockClient = {
            createTask: jest.fn().mockRejectedValue(new Error(errorMessage)),
            getTaskResult: jest.fn(),
            getBalance: jest.fn()
        };
        return mockClient;
    }

    /**
     * Create a mock client that times out
     * @returns {Object} Mock API client that always returns not ready
     */
    createMockClientTimeout() {
        const mockClient = {
            createTask: jest.fn().mockResolvedValue({
                type: 'polling',
                taskId: 'timeout_task'
            }),
            getTaskResult: jest.fn().mockResolvedValue(null), // Always returns not ready
            getBalance: jest.fn()
        };
        return mockClient;
    }

    /**
     * Helper to verify proxy settings in task data
     * @param {Object} taskData - Task data to verify
     * @param {Object} expectedProxy - Expected proxy configuration
     */
    verifyProxyData(taskData, expectedProxy) {
        if (expectedProxy.type && expectedProxy.uri) {
            expect(taskData.proxy).toBe(expectedProxy.uri);
            expect(taskData.proxyType).toBe(expectedProxy.type);
        } else if (typeof expectedProxy === 'string') {
            expect(taskData.proxy).toBe(expectedProxy);
        }
    }

    /**
     * Helper to create test cases for different proxy configurations
     * @returns {Array} Array of proxy test cases
     */
    getProxyTestCases() {
        return [
            {
                name: 'HTTP proxy with auth',
                proxy: { type: 'http', uri: 'user:pass@proxy.com:8080' },
                expected: { proxy: 'user:pass@proxy.com:8080', proxyType: 'http' }
            },
            {
                name: 'SOCKS5 proxy',
                proxy: { type: 'socks5', uri: 'socks5://proxy.com:1080' },
                expected: { proxy: 'socks5://proxy.com:1080', proxyType: 'socks5' }
            },
            {
                name: 'String proxy',
                proxy: 'http://user:pass@proxy.com:8080',
                expected: { proxy: 'http://user:pass@proxy.com:8080' }
            }
        ];
    }

    /**
     * Helper to create test cases for different question types
     * @returns {Array} Array of question test cases
     */
    getQuestionTestCases() {
        return [
            { code: '/m/015qff', description: 'traffic lights' },
            { code: '/m/01jw_1', description: 'buses' },
            { code: '/m/0199g', description: 'bicycles' },
            { code: '/m/04_sv', description: 'cars' },
            { code: '/m/01bjv', description: 'boats' },
            { code: '/m/013xlm', description: 'tractors' },
            { code: '/m/01lynh', description: 'stairs' },
            { code: '/m/014xcs', description: 'crosswalks' }
        ];
    }
}

module.exports = BaseCapsolverTest;