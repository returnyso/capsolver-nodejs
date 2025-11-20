const { Capsolver } = require('../lib');

/**
 * Capsolver AWS WAF Classification API format:
 *
 * Task type:
 * - AwsWafClassification
 *
 * Required parameters:
 * - type: AwsWafClassification
 * - images: Array of base64 encoded images
 * - question: The classification question/instruction
 *
 * Returns:
 * - objects: Array of selected image indices
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing AWS WAF Classification...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve AWS WAF Classification
        const result = await solver.awsWafClassification({
            images: [
                'base64_image_1',  // Base64 encoded image
                'base64_image_2',
                'base64_image_3'
            ],
            question: 'Select all images with traffic lights'  // The question/instruction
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