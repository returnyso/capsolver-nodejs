// jest is globally available, no need to import
const { Capsolver } = require('../lib');

describe('Image to Text', () => {
    let solver;

    beforeEach(() => {
        solver = new Capsolver('test-api-key');
        solver.solve = jest.fn();
    });

    describe('imageToText', () => {
        it('should create ImageToTextTask with base64 image', async () => {
            const base64Image = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ';

            await solver.imageToText(base64Image);

            expect(solver.solve).toHaveBeenCalledWith(
                {
                    type: 'ImageToTextTask',
                    body: base64Image
                },
                undefined
            );
        });

        it('should pass module options', async () => {
            const base64Image = 'base64data';

            await solver.imageToText(base64Image, {
                module: 'common',
                case: false,
                numeric: 1
            });

            const callArgs = solver.solve.mock.calls[0][0];
            expect(callArgs.body).toBe(base64Image);
            expect(callArgs.module).toBe('common');
            expect(callArgs.case).toBe(false);
            expect(callArgs.numeric).toBe(1);
        });

        it('should support different modules', async () => {
            const modules = ['common', 'queueit', 'botdetect', 'amazon', 'custom'];

            for (const module of modules) {
                await solver.imageToText('base64', { module });
                const lastCall = solver.solve.mock.calls[solver.solve.mock.calls.length - 1][0];
                expect(lastCall.module).toBe(module);
            }
        });

        it('should pass language hints', async () => {
            await solver.imageToText('base64', {
                module: 'common',
                lang: 'en'
            });

            const callArgs = solver.solve.mock.calls[0][0];
            expect(callArgs.lang).toBe('en');
        });

        it('should handle timeout option', async () => {
            await solver.imageToText('base64', {
                timeout: 30
            });

            expect(solver.solve).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: 'ImageToTextTask',
                    body: 'base64'
                }),
                30
            );
        });
    });
});