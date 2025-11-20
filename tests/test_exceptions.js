const { describe, it, expect } = require('@jest/globals');
const {
    CapsolverException,
    ValidationError,
    NetworkError,
    ApiError,
    TimeoutError,
    SolverError
} = require('../lib/exceptions');

describe('Exceptions', () => {
    describe('CapsolverException', () => {
        it('should be an instance of Error', () => {
            const error = new CapsolverException('Test error');
            expect(error).toBeInstanceOf(Error);
            expect(error).toBeInstanceOf(CapsolverException);
        });

        it('should have correct name and message', () => {
            const error = new CapsolverException('Test error');
            expect(error.name).toBe('CapsolverException');
            expect(error.message).toBe('Test error');
        });

        it('should capture stack trace', () => {
            const error = new CapsolverException('Test error');
            expect(error.stack).toBeDefined();
            expect(error.stack).toContain('CapsolverException');
        });
    });

    describe('ValidationError', () => {
        it('should extend CapsolverException', () => {
            const error = new ValidationError('Invalid input');
            expect(error).toBeInstanceOf(CapsolverException);
            expect(error).toBeInstanceOf(ValidationError);
        });

        it('should have correct name', () => {
            const error = new ValidationError('Invalid input');
            expect(error.name).toBe('ValidationError');
            expect(error.message).toBe('Invalid input');
        });
    });

    describe('NetworkError', () => {
        it('should extend CapsolverException', () => {
            const error = new NetworkError('Connection failed');
            expect(error).toBeInstanceOf(CapsolverException);
            expect(error).toBeInstanceOf(NetworkError);
        });

        it('should have correct name', () => {
            const error = new NetworkError('Connection failed');
            expect(error.name).toBe('NetworkError');
            expect(error.message).toBe('Connection failed');
        });
    });

    describe('ApiError', () => {
        it('should extend CapsolverException', () => {
            const error = new ApiError('API failed');
            expect(error).toBeInstanceOf(CapsolverException);
            expect(error).toBeInstanceOf(ApiError);
        });

        it('should store error code', () => {
            const error = new ApiError('API failed', 'ERROR_NO_BALANCE');
            expect(error.name).toBe('ApiError');
            expect(error.message).toBe('API failed');
            expect(error.errorCode).toBe('ERROR_NO_BALANCE');
        });

        it('should work without error code', () => {
            const error = new ApiError('API failed');
            expect(error.errorCode).toBe(null);
        });
    });

    describe('TimeoutError', () => {
        it('should extend CapsolverException', () => {
            const error = new TimeoutError('Task timeout');
            expect(error).toBeInstanceOf(CapsolverException);
            expect(error).toBeInstanceOf(TimeoutError);
        });

        it('should store timeout seconds', () => {
            const error = new TimeoutError('Task timeout', 120);
            expect(error.name).toBe('TimeoutError');
            expect(error.message).toBe('Task timeout');
            expect(error.timeoutSeconds).toBe(120);
        });

        it('should work without timeout seconds', () => {
            const error = new TimeoutError('Task timeout');
            expect(error.timeoutSeconds).toBe(null);
        });
    });

    describe('SolverError', () => {
        it('should extend CapsolverException', () => {
            const error = new SolverError('Solving failed');
            expect(error).toBeInstanceOf(CapsolverException);
            expect(error).toBeInstanceOf(SolverError);
        });

        it('should have correct name', () => {
            const error = new SolverError('Solving failed');
            expect(error.name).toBe('SolverError');
            expect(error.message).toBe('Solving failed');
        });
    });

    describe('Error hierarchy', () => {
        it('all errors should be catchable as CapsolverException', () => {
            const errors = [
                new ValidationError('test'),
                new NetworkError('test'),
                new ApiError('test'),
                new TimeoutError('test'),
                new SolverError('test')
            ];

            errors.forEach(error => {
                expect(error).toBeInstanceOf(CapsolverException);
            });
        });

        it('errors should not be instances of sibling classes', () => {
            const validationError = new ValidationError('test');
            const networkError = new NetworkError('test');

            expect(validationError).not.toBeInstanceOf(NetworkError);
            expect(networkError).not.toBeInstanceOf(ValidationError);
        });
    });
});