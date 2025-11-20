const { Capsolver } = require('../lib');
const fs = require('fs');

/**
 * Capsolver Image to Text (OCR) API format:
 *
 * Task type:
 * - ImageToTextTask
 *
 * Required parameters:
 * - type: ImageToTextTask
 * - body: Base64 encoded image (without data:image prefix)
 *
 * Optional parameters:
 * - module: Recognition module (common, queueit, amazon, etc.)
 * - case: Whether the result is case sensitive (true/false)
 * - score: Minimum confidence score (0.8 recommended)
 *
 * Returns:
 * - text: The recognized text from the image
 */

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing Image to Text solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Example base64 image (replace with actual image)
        const base64Image = '/9j/4AAQSkZJRgABAgAAAQABAAD/2wBDAAgGBgcGBQg...'; // truncated

        // Solve Image to Text (OCR)
        const result = await solver.imageToText({
            image: base64Image,  // Base64 encoded image
            module: 'common',  // Module type: common, queueit, amazon, etc.
            case: false  // Case sensitive (true/false)
            // Optional parameters:
            // score: 0.8  // Minimum confidence score
        });

        console.log('Text extracted from image:');
        console.log('Text:', result.text);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}