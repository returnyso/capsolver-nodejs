const ApiClient = require('./api');
const { ValidationError, TimeoutError, SolverError } = require('./exceptions');

class Capsolver {
    constructor(apiKey, options = {}) {
        if (!apiKey) {
            throw new ValidationError('API key is required');
        }

        this.apiKey = apiKey;
        this.defaultTimeout = options.defaultTimeout || 120;
        this.pollingInterval = options.pollingInterval || 3;
        this.apiClient = new ApiClient(apiKey);
        this.appId = (options.appId === "" || !options.appId) ? null : options.appId;
    }

    async getBalance() {
        const response = await this.apiClient.getBalance();
        return response.balance;
    }

    async solve(taskData, timeout = null) {
        if (!taskData || typeof taskData !== 'object') {
            throw new ValidationError('Task data must be an object');
        }

        if (!taskData.type) {
            throw new ValidationError('Task type is required');
        }

        const effectiveTimeout = timeout || this.defaultTimeout;

        if (this.appId) {
            taskData.appId = this.appId;
        }

        // Create task
        const createResponse = await this.apiClient.createTask(taskData);
        const taskId = createResponse.taskId;

        if (!taskId) {
            throw new SolverError('Failed to create task: no task ID received');
        }

        // Poll for result
        const startTime = Date.now();

        while ((Date.now() - startTime) / 1000 < effectiveTimeout) {
            await this.sleep(this.pollingInterval * 1000);

            const result = await this.apiClient.getTaskResult(taskId);

            if (result && result.status === 'ready') {
                return result.solution;
            } else if (result && result.status === 'failed') {
                throw new SolverError(`Task failed: ${result.errorDescription || 'Unknown error'}`);
            }
            // If result is null or status is 'processing', continue polling
        }

        throw new TimeoutError(
            `Task timeout after ${effectiveTimeout} seconds`,
            effectiveTimeout
        );
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Helper to normalize method parameters (support both object and positional styles)
    normalizeParams(params, fieldMappings) {
        if (typeof params === 'object' && !Array.isArray(params)) {
            // Object style - map fields
            const normalized = {};
            for (const [standard, aliases] of Object.entries(fieldMappings)) {
                const aliasArray = Array.isArray(aliases) ? aliases : [aliases];
                for (const alias of aliasArray) {
                    if (params[alias] !== undefined) {
                        normalized[standard] = params[alias];
                        break;
                    }
                }
            }
            // Copy all other parameters
            return { ...params, ...normalized };
        }
        // Positional parameters - handled by individual methods
        return params;
    }

    // ReCAPTCHA methods
    async recaptchaV2(params) {
        // Support both old style (positional) and new style (object) parameters
        let websiteURL, websiteKey, options;
        if (typeof params === 'string') {
            // Old style: recaptchaV2(url, key, options)
            websiteURL = arguments[0];
            websiteKey = arguments[1];
            options = arguments[2] || {};
        } else {
            // New style: recaptchaV2({ url, sitekey, ... })
            websiteURL = params.url || params.websiteURL;
            websiteKey = params.sitekey || params.websiteKey;
            options = params;
        }

        const taskData = {
            type: options.proxy ? 'ReCaptchaV2Task' : 'ReCaptchaV2TaskProxyless',
            websiteURL,
            websiteKey,
            ...options
        };

        if (options.proxy) {
            this.addProxyData(taskData, options.proxy);
        }

        return this.solve(taskData, options.timeout);
    }

    async recaptchaV3(websiteURL, websiteKey, options = {}) {
        const taskData = {
            type: options.proxy ? 'ReCaptchaV3Task' : 'ReCaptchaV3TaskProxyless',
            websiteURL,
            websiteKey,
            pageAction: options.pageAction || 'submit',
            minScore: options.minScore || 0.7,
            ...options
        };

        if (options.proxy) {
            this.addProxyData(taskData, options.proxy);
        }

        return this.solve(taskData, options.timeout);
    }

    async recaptchaEnterprise(params) {
        let websiteURL, websiteKey, options;
        if (typeof params === 'string') {
            // Old style: recaptchaEnterprise(url, key, options)
            websiteURL = arguments[0];
            websiteKey = arguments[1];
            options = arguments[2] || {};
        } else {
            // New style: recaptchaEnterprise({ url, sitekey, ... })
            websiteURL = params.url || params.websiteURL;
            websiteKey = params.sitekey || params.websiteKey;
            options = params;
        }

        const taskData = {
            type: options.proxy ? 'ReCaptchaV2EnterpriseTask' : 'ReCaptchaV2EnterpriseTaskProxyless',
            websiteURL,
            websiteKey,
            ...options
        };

        if (options.proxy) {
            this.addProxyData(taskData, options.proxy);
        }

        return this.solve(taskData, options.timeout);
    }

    // Add V3 Enterprise method
    async recaptchaEnterpriseV3(params) {
        let websiteURL, websiteKey, pageAction, minScore, options;
        if (typeof params === 'string') {
            websiteURL = arguments[0];
            websiteKey = arguments[1];
            options = arguments[2] || {};
            pageAction = options.pageAction || 'submit';
            minScore = options.minScore || 0.7;
        } else {
            websiteURL = params.url || params.websiteURL;
            websiteKey = params.sitekey || params.websiteKey;
            pageAction = params.pageAction || 'submit';
            minScore = params.minScore || 0.7;
            options = params;
        }

        const taskData = {
            type: options.proxy ? 'ReCaptchaV3EnterpriseTask' : 'ReCaptchaV3EnterpriseTaskProxyless',
            websiteURL,
            websiteKey,
            pageAction,
            minScore,
            ...options
        };

        if (options.proxy) {
            this.addProxyData(taskData, options.proxy);
        }

        return this.solve(taskData, options.timeout);
    }

    async recaptchaClassification(params) {
        let url, image, question, options;
        if (typeof params === 'object') {
            url = params.url || params.websiteURL;
            image = params.image;
            question = params.question;
            options = params;
        } else {
            // Old style support
            question = arguments[0];
            options = arguments[1] || {};
            url = options.url || options.websiteURL;
            image = options.image;
        }

        const taskData = {
            type: 'ReCaptchaV2Classification',
            websiteURL: url,
            image,
            question,
            ...options
        };

        return this.solve(taskData, options.timeout);
    }

    // GeeTest methods
    async geetest(params) {
        let websiteURL, gt, challenge, options;
        if (typeof params === 'string') {
            // Old style: geetest(url, gt, challenge, options)
            websiteURL = arguments[0];
            gt = arguments[1];
            challenge = arguments[2];
            options = arguments[3] || {};
        } else {
            // New style: geetest({ url, gt, challenge, ... })
            websiteURL = params.url || params.websiteURL;
            gt = params.gt;
            challenge = params.challenge;
            options = params;
        }

        const taskData = {
            type: options.proxy ? 'GeeTestTask' : 'GeeTestTaskProxyless',
            websiteURL,
            gt,
            challenge,
            ...options
        };

        if (options.proxy) {
            this.addProxyData(taskData, options.proxy);
        }

        return this.solve(taskData, options.timeout);
    }

    async geetestV4(websiteURL, captchaId, options = {}) {
        const taskData = {
            type: options.proxy ? 'GeeTestV4Task' : 'GeeTestV4TaskProxyless',
            websiteURL,
            captchaId,
            ...options
        };

        if (options.proxy) {
            this.addProxyData(taskData, options.proxy);
        }

        return this.solve(taskData, options.timeout);
    }

    // Image to text
    async imageToText(params) {
        let base64Image, options;
        if (typeof params === 'string') {
            // Old style: imageToText(image, options)
            base64Image = arguments[0];
            options = arguments[1] || {};
        } else {
            // New style: imageToText({ image, ... })
            base64Image = params.image || params.body || params.base64Image;
            options = params;
        }

        const taskData = {
            type: 'ImageToTextTask',
            body: base64Image,
            ...options
        };

        return this.solve(taskData, options.timeout);
    }

    // MTCaptcha
    async mtcaptcha(websiteURL, websiteKey, options = {}) {
        const taskData = {
            type: options.proxy ? 'MtCaptchaTask' : 'MtCaptchaTaskProxyless',
            websiteURL,
            websiteKey,
            ...options
        };

        if (options.proxy) {
            this.addProxyData(taskData, options.proxy);
        }

        return this.solve(taskData, options.timeout);
    }

    // DataDome
    async datadome(params) {
        let pageurl, userAgent, captcha_url, proxy, options;
        if (typeof params === 'object') {
            pageurl = params.pageurl || params.websiteURL;
            userAgent = params.userAgent;
            captcha_url = params.captcha_url || params.captchaUrl;
            proxy = params.proxy;
            options = params;
        } else {
            throw new ValidationError('datadome requires object parameters');
        }

        if (!pageurl || !userAgent || !captcha_url || !proxy) {
            throw new ValidationError('pageurl, userAgent, captcha_url and proxy are required for datadome');
        }

        const taskData = {
            type: 'DatadomeSliderTask',
            websiteURL: pageurl,
            userAgent,
            captchaUrl: captcha_url,
            ...options
        };

        this.addProxyData(taskData, proxy);

        return this.solve(taskData, options.timeout);
    }

    // Cloudflare
    async cloudflareTurnstile(params) {
        let websiteURL, websiteKey, options;
        if (typeof params === 'string') {
            // Old style: cloudflareTurnstile(url, key, options)
            websiteURL = arguments[0];
            websiteKey = arguments[1];
            options = arguments[2] || {};
        } else {
            // New style: turnstile({ url, sitekey, ... })
            websiteURL = params.url || params.websiteURL;
            websiteKey = params.sitekey || params.websiteKey;
            options = params;
        }

        const taskData = {
            type: options.proxy ? 'AntiTurnstileTask' : 'AntiTurnstileTaskProxyless',
            websiteURL,
            websiteKey,
            ...options
        };

        if (options.proxy) {
            this.addProxyData(taskData, options.proxy);
        }

        return this.solve(taskData, options.timeout);
    }

    // Alias for cloudflareTurnstile
    async turnstile(params) {
        return this.cloudflareTurnstile(params);
    }

    // Alias for imperva
    async impervaCaptcha(params) {
        return this.imperva(params);
    }

    async cloudflareChallenge(params) {
        let websiteURL, userAgent, options;
        if (typeof params === 'string') {
            // Old style: cloudflareChallenge(url, userAgent, options)
            websiteURL = arguments[0];
            userAgent = arguments[1];
            options = arguments[2] || {};
        } else {
            // New style: cloudflareChallenge({ url, userAgent, proxy, ... })
            websiteURL = params.url || params.websiteURL;
            userAgent = params.userAgent;
            options = params;
        }

        // Cloudflare requires proxy
        if (!options.proxy) {
            throw new ValidationError('Proxy is required for Cloudflare Challenge');
        }

        const taskData = {
            type: 'AntiCloudflareTask',
            websiteURL,
            userAgent,
            ...options
        };

        if (options.proxy) {
            this.addProxyData(taskData, options.proxy);
        }

        return this.solve(taskData, options.timeout);
    }

    // AWS WAF
    async awsWaf(params) {
        let websiteURL, sitekey, context, iv, challenge_script, captcha_script, options;
        if (typeof params === 'string') {
            // Old style: awsWaf(url, context, iv, options)
            websiteURL = arguments[0];
            context = arguments[1];
            iv = arguments[2];
            options = arguments[3] || {};
        } else {
            // New style: awsWaf({ url, sitekey, context, iv, ... })
            websiteURL = params.url || params.websiteURL;
            sitekey = params.sitekey || params.awsKey;
            context = params.context || params.awsContext;
            iv = params.iv || params.awsIv;
            challenge_script = params.challenge_script || params.awsChallengeJs;
            captcha_script = params.captcha_script || params.awsCaptchaApiJs || params.awsApiJs;
            options = params;
        }

        const taskData = {
            type: options.proxy ? 'AntiAwsWafTask' : 'AntiAwsWafTaskProxyless',
            websiteURL,
            ...options
        };

        if (sitekey) taskData.awsKey = sitekey;
        if (context) taskData.awsContext = context;
        if (iv) taskData.awsIv = iv;
        if (challenge_script) taskData.awsChallengeJs = challenge_script;
        if (captcha_script) taskData.awsCaptchaApiJs = captcha_script;

        if (options.proxy) {
            this.addProxyData(taskData, options.proxy);
        }

        return this.solve(taskData, options.timeout);
    }

    async awsWafClassification(params) {
        let images, question, websiteURL, previousSolution, options;
        if (typeof params === 'object' && !Array.isArray(params)) {
            images = params.images;
            question = params.question;
            websiteURL = params.websiteURL;
            previousSolution = params.previousSolution;
            options = params;
        } else {
            // Old style support
            images = arguments[0];
            question = arguments[1];
            options = arguments[2] || {};
            websiteURL = options.websiteURL;
            previousSolution = options.previousSolution;
        }

        const taskData = {
            type: 'AwsWafClassification',
            images,
            question,
            ...options
        };

        if (websiteURL) taskData.websiteURL = websiteURL;
        if (previousSolution) taskData.previousSolution = previousSolution;

        return this.solve(taskData, options.timeout);
    }

    // Akamai
    async akamaiWeb(params) {
        let url, abck, bmsz, script, version, sensor_count, proxy, options;
        if (typeof params === 'object') {
            url = params.url || params.websiteURL;
            abck = params.abck;
            bmsz = params.bmsz;
            script = params.script;
            version = params.version || '2.0';
            sensor_count = params.sensor_count || params.sensorCount || 1;
            proxy = params.proxy;
            options = params;
        } else {
            throw new ValidationError('akamaiWeb requires object parameters');
        }

        if (!url) {
            throw new ValidationError('url is required for akamaiWeb');
        }

        const taskData = {
            type: proxy ? 'AntiAkamaiWebTask' : 'AntiAkamaiWebTaskProxyless',
            url,
            version,
            sensorCount: sensor_count,
            ...options
        };

        if (abck) taskData.abck = abck;
        if (bmsz) taskData.bmsz = bmsz;
        if (script) taskData.script = script;

        if (proxy) {
            this.addProxyData(taskData, proxy);
        }

        return this.solve(taskData, options.timeout);
    }

    async akamaiBmp(params) {
        let deviceLinkId, deviceName, pow, puzzleType, abck, bmsz, options;
        if (typeof params === 'object') {
            deviceLinkId = params.deviceLinkId;
            deviceName = params.deviceName;
            pow = params.pow;
            puzzleType = params.puzzleType;
            abck = params.abck;
            bmsz = params.bmsz;
            options = params;
        } else {
            throw new ValidationError('akamaiBmp requires object parameters');
        }

        if (!deviceLinkId || !deviceName) {
            throw new ValidationError('deviceLinkId and deviceName are required for akamaiBmp');
        }

        const taskData = {
            type: 'AntiAkamaiBmpTask',
            deviceLinkId,
            deviceName,
            ...options
        };

        if (pow) taskData.pow = pow;
        if (puzzleType !== undefined) taskData.puzzleType = puzzleType;
        if (abck) taskData.abck = abck;
        if (bmsz) taskData.bmsz = bmsz;

        return this.solve(taskData, options.timeout);
    }

    // Imperva
    async imperva(params) {
        let url, reese_script_url, script_url, is_utmvc, html, proxy, cookies, options;
        if (typeof params === 'object') {
            url = params.url || params.websiteURL;
            reese_script_url = params.reese_script_url || params.reeseScriptURL;
            script_url = params.script_url || params.scriptURL;
            is_utmvc = params.is_utmvc || params.isUtmvc;
            html = params.html;
            proxy = params.proxy;
            cookies = params.cookies;
            options = params;
        } else {
            throw new ValidationError('imperva requires object parameters');
        }

        if (!url) {
            throw new ValidationError('url is required for imperva');
        }

        const taskData = {
            type: proxy ? 'AntiImpervaTask' : 'AntiImpervaTaskProxyless',
            websiteURL: url,
            ...options
        };

        if (reese_script_url) taskData.reeseScriptURL = reese_script_url;
        if (script_url) taskData.scriptURL = script_url;
        if (is_utmvc) taskData.isUtmvc = is_utmvc;
        if (html) taskData.html = html;
        if (cookies) taskData.cookies = cookies;

        if (proxy) {
            this.addProxyData(taskData, proxy);
        }

        return this.solve(taskData, options.timeout);
    }

    // Vision Engine
    async visionEngine(params) {
        let module, image, imageBackground, question, websiteURL, options;
        if (typeof params === 'object') {
            module = params.module;
            image = params.image;
            imageBackground = params.imageBackground;
            question = params.question;
            websiteURL = params.websiteURL;
            options = params;
        } else {
            // Old style not supported for visionEngine
            throw new ValidationError('visionEngine requires object parameters');
        }

        if (!module || !image) {
            throw new ValidationError('module and image are required for visionEngine');
        }

        const taskData = {
            type: 'VisionEngine',
            module,
            image,
            ...options
        };

        if (imageBackground) taskData.imageBackground = imageBackground;
        if (question) taskData.question = question;
        if (websiteURL) taskData.websiteURL = websiteURL;

        return this.solve(taskData, options.timeout);
    }

    // Helper method to add proxy data
    addProxyData(taskData, proxy) {
        if (typeof proxy === 'string') {
            // Parse proxy string format: type://user:pass@host:port
            const match = proxy.match(/^(https?|socks5?):\/\/(?:([^:]+):([^@]+)@)?([^:]+):(\d+)$/);
            if (match) {
                taskData.proxyType = match[1];
                taskData.proxyAddress = match[4];
                taskData.proxyPort = parseInt(match[5]);
                if (match[2]) {
                    taskData.proxyLogin = match[2];
                    taskData.proxyPassword = match[3];
                }
            }
        } else if (typeof proxy === 'object') {
            taskData.proxyType = proxy.type;
            taskData.proxyAddress = proxy.address;
            taskData.proxyPort = proxy.port;
            if (proxy.login) {
                taskData.proxyLogin = proxy.login;
                taskData.proxyPassword = proxy.password;
            }
        }
    }
}

module.exports = Capsolver;