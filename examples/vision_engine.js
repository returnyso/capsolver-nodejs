const { Capsolver } = require('../lib');

/**
 * Capsolver Vision Engine API format:
 *
 * Task type:
 * - VisionEngine
 *
 * Required parameters:
 * - type: VisionEngine
 * - module: The model to use (see supported modules below)
 * - image: Base64 encoded image content (no newlines, no data:image prefix)
 *
 * Optional parameters:
 * - imageBackground: Base64 encoded background image content
 * - question: Task-specific question (e.g., 'space_detection')
 * - websiteURL: Page source URL to improve accuracy
 *
 * Supported modules:
 * - slider_1: General slider captcha
 * - shein: SHEIN specific captcha
 * - queueit: QueueIT captcha
 * - space_detection: Space detection tasks
 * - And many more - check Capsolver documentation
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing Vision Engine solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve Vision Engine task
        const result = await solver.visionEngine({
            module: 'slider_1',  // The model to use (slider_1, shein, queueit, etc.)
            image: 'base64_encoded_image',  // Base64 encoded image (required)
            // Optional parameters:
            // imageBackground: 'base64_encoded_background',  // Background image if needed
            // question: 'space_detection',  // Task-specific question
            websiteURL: 'https://example.com'  // Optional for better accuracy
        });

        console.log('Solution received:');
        console.log('Result:', result);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}