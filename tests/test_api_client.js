// jest is globally available, no need to import
const ApiClient = require('../lib/api');
const { NetworkError, ApiError } = require('../lib/exceptions');
const axios = require('axios');

jest.mock('axios');

describe('ApiClient', () => {
    let apiClient;
    let mockAxiosInstance;

    beforeEach(() => {
        mockAxiosInstance = {
            post: jest.fn()
        };
        axios.create.mockReturnValue(mockAxiosInstance);
        apiClient = new ApiClient('test-api-key');
    });

    describe('constructor', () => {
        it('should initialize with default base URL', () => {
            expect(axios.create).toHaveBeenCalledWith({
                baseURL: 'https://api.capsolver.com',
                timeout: 30000,
                headers: { 'Content-Type': 'application/json' }
            });
        });

        it('should accept custom base URL', () => {
            new ApiClient('test-key', 'https://custom.api.com');
            expect(axios.create).toHaveBeenCalledWith({
                baseURL: 'https://custom.api.com',
                timeout: 30000,
                headers: { 'Content-Type': 'application/json' }
            });
        });
    });

    describe('request', () => {
        it('should make successful request', async () => {
            mockAxiosInstance.post.mockResolvedValue({
                data: { errorId: 0, balance: 10.50 }
            });

            const result = await apiClient.request('/getBalance');

            expect(result).toEqual({ errorId: 0, balance: 10.50 });
            expect(mockAxiosInstance.post).toHaveBeenCalledWith('/getBalance', {
                clientKey: 'test-api-key'
            });
        });

        it('should include additional data in request', async () => {
            mockAxiosInstance.post.mockResolvedValue({
                data: { errorId: 0, taskId: '123' }
            });

            await apiClient.request('/createTask', { task: { type: 'TestTask' } });

            expect(mockAxiosInstance.post).toHaveBeenCalledWith('/createTask', {
                clientKey: 'test-api-key',
                task: { type: 'TestTask' }
            });
        });

        it('should throw ApiError for API errors', async () => {
            mockAxiosInstance.post.mockResolvedValue({
                data: {
                    errorId: 1,
                    errorCode: 'ERROR_NO_BALANCE',
                    errorDescription: 'Insufficient balance'
                }
            });

            await expect(apiClient.request('/createTask'))
                .rejects.toThrow(ApiError);

            try {
                await apiClient.request('/createTask');
            } catch (error) {
                expect(error.message).toBe('Insufficient balance');
                expect(error.errorCode).toBe('ERROR_NO_BALANCE');
            }
        });

        it('should throw NetworkError for timeout', async () => {
            const timeoutError = new Error('timeout');
            timeoutError.code = 'ECONNABORTED';
            mockAxiosInstance.post.mockRejectedValue(timeoutError);

            await expect(apiClient.request('/test'))
                .rejects.toThrow(NetworkError);
        });

        it('should throw NetworkError for HTTP errors', async () => {
            const httpError = new Error('Request failed');
            httpError.response = {
                status: 500,
                statusText: 'Internal Server Error'
            };
            mockAxiosInstance.post.mockRejectedValue(httpError);

            await expect(apiClient.request('/test'))
                .rejects.toThrow(NetworkError);

            try {
                await apiClient.request('/test');
            } catch (error) {
                expect(error.message).toBe('HTTP 500: Internal Server Error');
            }
        });
    });

    describe('helper methods', () => {
        beforeEach(() => {
            apiClient.request = jest.fn();
        });

        it('should call createTask', async () => {
            apiClient.request.mockResolvedValue({ taskId: '123' });
            const result = await apiClient.createTask({ type: 'TestTask' });

            expect(result).toEqual({ taskId: '123' });
            expect(apiClient.request).toHaveBeenCalledWith('/createTask', {
                task: { type: 'TestTask' }
            });
        });

        it('should call getTaskResult', async () => {
            apiClient.request.mockResolvedValue({ status: 'ready' });
            const result = await apiClient.getTaskResult('123');

            expect(result).toEqual({ status: 'ready' });
            expect(apiClient.request).toHaveBeenCalledWith('/getTaskResult', {
                taskId: '123'
            });
        });

        it('should call getBalance', async () => {
            apiClient.request.mockResolvedValue({ balance: 10.50 });
            const result = await apiClient.getBalance();

            expect(result).toEqual({ balance: 10.50 });
            expect(apiClient.request).toHaveBeenCalledWith('/getBalance');
        });
    });
});