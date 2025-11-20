const { Capsolver } = require('../lib');

/**
 * Capsolver ReCAPTCHA Classification API format:
 *
 * Task type:
 * - ReCaptchaClassification
 *
 * Required parameters:
 * - type: ReCaptchaClassification
 * - images: Array of base64 encoded images
 * - question: The classification question/instruction
 *
 * Returns:
 * - objects: Array of selected image indices (0-based)
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing ReCAPTCHA Classification...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve ReCAPTCHA Classification
        const result = await solver.recaptchaClassification({
            images: [
                'base64_image1',  // Base64 encoded image
                'base64_image2',
                'base64_image3'
            ],
            question: 'Select all images with vehicles'  // The classification question
        });

        console.log('Classification result:');
        console.log('Answer:', result.answer);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}