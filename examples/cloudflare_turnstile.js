const { Capsolver } = require('../lib');

async function main() {
    // Get API key from environment variable
    const apiKey = process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER;

    if (!apiKey) {
        console.error('Please set CAPSOLVER_API_KEY environment variable');
        process.exit(1);
    }

    console.log('Testing Cloudflare Turnstile solving...');

    const solver = new Capsolver(apiKey);

    try {
        // Check balance first
        const balance = await solver.getBalance();
        console.log(`Account balance: $${balance}`);

        // Solve Cloudflare Turnstile
        const result = await solver.cloudflareTurnstile({
            url: 'https://demo.turnstile.workers.dev',
            sitekey: '0x4AAAAAAAJel0hpG0Q7gaev'
        });

        console.log('Solution received:');
        console.log('Token:', result.token);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}