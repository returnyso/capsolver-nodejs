/**
 * Capsolver SDK Exception Classes
 */

class CapsolverException extends Error {
    constructor(message) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

class ValidationError extends CapsolverException {
    constructor(message) {
        super(message);
    }
}

class NetworkError extends CapsolverException {
    constructor(message) {
        super(message);
    }
}

class ApiError extends CapsolverException {
    constructor(message, errorCode = null) {
        super(message);
        this.errorCode = errorCode;
    }
}

class TimeoutError extends CapsolverException {
    constructor(message, timeoutSeconds = null) {
        super(message);
        this.timeoutSeconds = timeoutSeconds;
    }
}

class SolverError extends CapsolverException {
    constructor(message) {
        super(message);
    }
}

module.exports = {
    CapsolverException,
    ValidationError,
    NetworkError,
    ApiError,
    TimeoutError,
    SolverError
};