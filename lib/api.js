const axios = require('axios');
const { NetworkError, ApiError } = require('./exceptions');

class ApiClient {
    constructor(apiKey, baseUrl = 'https://api.capsolver.com') {
        this.apiKey = apiKey;
        this.baseUrl = baseUrl;
        this.client = axios.create({
            baseURL: baseUrl,
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }

    async request(endpoint, data = {}) {
        const payload = {
            clientKey: this.apiKey,
            ...data
        };

        try {
            const response = await this.client.post(endpoint, payload);
            const result = response.data;

            if (result.errorId === 0) {
                return result;
            } else {
                throw new ApiError(
                    result.errorDescription || `API Error: ${result.errorCode}`,
                    result.errorCode
                );
            }
        } catch (error) {
            if (error instanceof ApiError) {
                throw error;
            }

            if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
                throw new NetworkError(`Request timeout: ${error.message}`);
            }

            if (error.response) {
                throw new NetworkError(
                    `HTTP ${error.response.status}: ${error.response.statusText}`
                );
            }

            throw new NetworkError(`Network error: ${error.message}`);
        }
    }

    async createTask(taskData) {
        return this.request('/createTask', { task: taskData });
    }

    async getTaskResult(taskId) {
        return this.request('/getTaskResult', { taskId });
    }

    async getBalance() {
        return this.request('/getBalance');
    }
}

module.exports = ApiClient;