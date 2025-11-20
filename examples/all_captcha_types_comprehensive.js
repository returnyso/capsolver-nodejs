/**
 * Comprehensive example demonstrating ALL supported CAPTCHA types and Anti-Bot systems
 * in the Capsolver Node.js SDK
 */

const { Capsolver } = require('../lib');

// Initialize the solver with your API key
const solver = new Capsolver(process.env.CAPSOLVER_API_KEY || process.env.APIKEY_CAPSOLVER);

function printSection(title) {
    console.log('\n' + '='.repeat(60));
    console.log(`  ${title}`);
    console.log('='.repeat(60) + '\n');
}

async function main() {
    console.log(`
    ╔══════════════════════════════════════════════════════════╗
    ║     Capsolver Node.js SDK - All Supported Types Demo    ║
    ╚══════════════════════════════════════════════════════════╝
    `);

    // Check balance first
    try {
        const balance = await solver.getBalance();
        console.log(`💰 Account Balance: $${balance}\n`);
    } catch (error) {
        console.log(`❌ Failed to get balance: ${error.message}`);
    }

    // ============================================================
    // CAPTCHA TYPES
    // ============================================================

    printSection('📝 TRADITIONAL CAPTCHA TYPES');

    // 1. ReCAPTCHA v2
    console.log('1️⃣  ReCAPTCHA v2');
    console.log('-'.repeat(40));
    try {
        const result = await solver.recaptchaV2({
            url: 'https://www.google.com/recaptcha/api2/demo',
            sitekey: '6Le-wvkSAAAAAPBMRTvw0Q4Muexq9bi0DJwx_mJ-'
        });
        console.log(`✅ Success: Token = ${result.gRecaptchaResponse.substring(0, 50)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 2. ReCAPTCHA v3
    console.log('\n2️⃣  ReCAPTCHA v3');
    console.log('-'.repeat(40));
    try {
        const result = await solver.recaptchaV3({
            url: 'https://example.com',
            sitekey: '6LcR_okUAAAAAPYrPe-HK_0RULO1aZM15ENyM-Mf',
            pageAction: 'submit',
            minScore: 0.7
        });
        console.log(`✅ Success: Token = ${result.gRecaptchaResponse.substring(0, 50)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 3. ReCAPTCHA Enterprise
    console.log('\n3️⃣  ReCAPTCHA Enterprise');
    console.log('-'.repeat(40));
    try {
        const result = await solver.recaptchaEnterprise({
            url: 'https://enterprise-demo.recaptcha.net',
            sitekey: '6LcR_RsTAAAAAN-EayYfRZx0NPPd3erty5XTmnFH'
        });
        console.log(`✅ Success: Token = ${result.gRecaptchaResponse.substring(0, 50)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 4. GeeTest v3
    console.log('\n4️⃣  GeeTest v3');
    console.log('-'.repeat(40));
    try {
        const result = await solver.geetest({
            url: 'https://www.geetest.com/demo',
            gt: '81dc9bdb52d04dc20036dbd8313ed055',
            challenge: 'd93591bdf7860e1e4ee2fca799911215'
        });
        console.log(`✅ Success: Challenge = ${result.challenge}`);
        console.log(`           Validate = ${result.validate}`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 5. GeeTest v4
    console.log('\n5️⃣  GeeTest v4');
    console.log('-'.repeat(40));
    try {
        const result = await solver.geetestV4({
            url: 'https://www.geetest.com/adaptive-captcha-demo',
            captchaId: '647f5ed2ed8acb4be36784e01556bb71'
        });
        console.log(`✅ Success: Lot Number = ${result.lot_number || 'N/A'}`);
        console.log(`           Pass Token = ${(result.pass_token || 'N/A').substring(0, 30)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 6. MTCaptcha
    console.log('\n6️⃣  MTCaptcha');
    console.log('-'.repeat(40));
    try {
        const result = await solver.mtcaptcha({
            url: 'https://example.com',
            sitekey: 'MTPublic-DemoKey9M'
        });
        console.log(`✅ Success: Token = ${result.token.substring(0, 50)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 7. Image to Text (OCR)
    console.log('\n7️⃣  Image to Text (OCR)');
    console.log('-'.repeat(40));
    try {
        // Base64 encoded image example
        const base64Image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
        const result = await solver.imageToText({
            image: base64Image
        });
        console.log(`✅ Success: Text = ${result.text}`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 8. ReCAPTCHA Classification
    console.log('\n8️⃣  ReCAPTCHA Classification');
    console.log('-'.repeat(40));
    try {
        const result = await solver.recaptchaClassification({
            images: ['base64_image_1', 'base64_image_2'],
            question: 'Select all images with traffic lights'
        });
        console.log(`✅ Success: Objects = ${result.objects || []}`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // ============================================================
    // ANTI-BOT SYSTEMS
    // ============================================================

    printSection('🛡️ ANTI-BOT SYSTEMS');

    // 9. Cloudflare Challenge
    console.log('9️⃣  Cloudflare Challenge');
    console.log('-'.repeat(40));
    try {
        const result = await solver.cloudflareChallenge({
            url: 'https://example.com',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            proxy: { type: 'http', address: 'proxy.example.com', port: 8080 }
        });
        console.log(`✅ Success: CF Clearance = ${(result.cf_clearance || 'N/A').substring(0, 30)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 10. Cloudflare Turnstile
    console.log('\n🔟 Cloudflare Turnstile');
    console.log('-'.repeat(40));
    try {
        const result = await solver.cloudflareTurnstile({
            url: 'https://example.com',
            sitekey: '0x4AAAAAAAJel0tVgmFWu-pJPVT'
        });
        console.log(`✅ Success: Token = ${result.token.substring(0, 50)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 11. DataDome Slider
    console.log('\n1️⃣1️⃣ DataDome Slider');
    console.log('-'.repeat(40));
    try {
        const result = await solver.datadome({
            url: 'https://example.com',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            captchaUrl: 'https://geo.captcha-delivery.com/captcha/?initialCid=...',
            proxy: { type: 'http', address: 'proxy.example.com', port: 8080 }
        });
        console.log(`✅ Success: Cookie = ${result.cookie.substring(0, 50)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 12. AWS WAF
    console.log('\n1️⃣2️⃣ AWS WAF');
    console.log('-'.repeat(40));
    try {
        const result = await solver.awsWaf({
            url: 'https://example.com',
            sitekey: 'AQIDAHjcYu...',
            context: '7cf3f1cc-58b1-4b2b-9823-6d20104ccd60',
            iv: 'AQIDBA==',
            challenge_script: 'https://example.com/challenge.js'
        });
        console.log(`✅ Success: Cookie = ${(result.cookie || 'N/A').substring(0, 30)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 13. AWS WAF Classification
    console.log('\n1️⃣3️⃣ AWS WAF Classification');
    console.log('-'.repeat(40));
    try {
        const result = await solver.awsWafClassification({
            images: ['base64_image_1', 'base64_image_2'],
            question: 'Select all cars'
        });
        console.log(`✅ Success: Objects = ${result.objects || []}`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 14. Akamai Web
    console.log('\n1️⃣4️⃣ Akamai Web');
    console.log('-'.repeat(40));
    try {
        const result = await solver.akamaiWeb({
            url: 'https://example.com',
            version: '2.0',
            abck: '72E5A73EA5BF0BF80DDD48F3F64E0AB4~-1~YAAQ...',
            bmsz: '02A0D6E1...',
            sensorCount: 3
        });
        console.log(`✅ Success: Sensor Data = ${result.sensorData.substring(0, 50)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 15. Akamai BMP
    console.log('\n1️⃣5️⃣ Akamai BMP');
    console.log('-'.repeat(40));
    try {
        const result = await solver.akamaiBmp({
            url: 'https://example.com',
            packageName: 'com.example.app',
            version: '1.0.0',
            country: 'US'
        });
        console.log(`✅ Success: Device Link = ${result.deviceLink.substring(0, 50)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 16. Imperva (Incapsula) - Captcha
    console.log('\n1️⃣6️⃣ Imperva Captcha');
    console.log('-'.repeat(40));
    try {
        const result = await solver.imperva({
            url: 'https://example.com',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        });
        console.log(`✅ Success: Token = ${(result.token || 'N/A').substring(0, 30)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 17. Imperva - Reese84
    console.log('\n1️⃣7️⃣ Imperva Reese84');
    console.log('-'.repeat(40));
    try {
        const result = await solver.imperva({
            url: 'https://example.com',
            reese_script_url: 'https://example.com/reese84-script-with-dashes.js'
        });
        console.log(`✅ Success: Cookie = ${(result.cookie || 'N/A').substring(0, 30)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 18. Imperva - UTMVC
    console.log('\n1️⃣8️⃣ Imperva UTMVC');
    console.log('-'.repeat(40));
    try {
        const result = await solver.imperva({
            url: 'https://example.com',
            script_url: 'https://example.com/_Incapsula_Resource',
            is_utmvc: true,
            cookies: [
                { name: 'incap_ses_xxx', value: 'cookie_value' }
            ]
        });
        console.log(`✅ Success: Cookie = ${(result.cookie || 'N/A').substring(0, 30)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // 19. Vision Engine
    console.log('\n1️⃣9️⃣ Vision Engine');
    console.log('-'.repeat(40));
    try {
        const result = await solver.visionEngine({
            websiteURL: 'https://example.com',
            module: 'select_traffic_lights',
            image: 'base64_encoded_image'
        });
        console.log(`✅ Success: Solution = ${result.solution || 'N/A'}`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }

    // ============================================================
    // SUMMARY
    // ============================================================

    printSection('📊 SUMMARY');

    console.log(`
    This demo showcased all 19 supported CAPTCHA types and Anti-Bot systems
    in the Capsolver Node.js SDK.

    Each type may have additional optional parameters and configurations.
    Please refer to the official Capsolver documentation for detailed
    API specifications and pricing information.

    🌐 Website: https://www.capsolver.com
    📚 Documentation: https://docs.capsolver.com
    `);
}

// Run the demo
if (require.main === module) {
    main().catch(error => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
}