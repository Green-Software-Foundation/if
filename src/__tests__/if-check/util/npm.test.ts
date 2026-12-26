import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

const mockInfo = jest.fn();

jest.mock('node:readline/promises', () =>
  require('../../../__mocks__/readline')
);
jest.mock('../../../common/util/logger', () => ({
  logger: {
    info: mockInfo,
  },
}));

const mockExecFileSync = jest.fn();

jest.mock('child_process', () => {
  const originalModule = jest.requireActual('child_process');
  return {
    ...originalModule,
    execFileSync: mockExecFileSync,
  };
});

import {executeCommands} from '../../../if-check/util/npm';

describe('if-check/util/npm: ', () => {
  const originalEnv = process.env;
  const originalArgv1 = process.argv[1];
  const logSpy = jest.spyOn(global.console, 'log');

  /**
   * Gets the directory where `if-env` was asked to generate its files.
   */
  const getTemporaryDirectory = (): string =>
    mockExecFileSync.mock.calls[0][2].env.CURRENT_DIR;

  describe('executeCommands(): ', () => {
    beforeEach(() => {
      jest.clearAllMocks();
      process.env = {...originalEnv};
    });

    afterEach(() => {
      process.env = originalEnv;
      process.argv[1] = originalArgv1;
    });

    it('successfully executes with correct commands.', async () => {
      process.argv[1] = '/path/to/if-check/index.js';
      const manifest = './src/__mocks__/mock-manifest.yaml';

      await executeCommands(manifest);

      const manifestPath = path.resolve(manifest);
      const temporaryDirectory = getTemporaryDirectory();
      const executedManifest = path.join(
        temporaryDirectory,
        're-mock-manifest.yaml'
      );

      expect.assertions(5);
      expect(logSpy).toHaveBeenCalledWith(
        '✔ if-check successfully verified mock-manifest.yaml\n'
      );
      expect(mockExecFileSync).toHaveBeenCalledTimes(3);
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        1,
        process.execPath,
        [...process.execArgv, '/path/to/if-env', '-m', manifestPath, '--cwd'],
        {
          stdio: 'ignore',
          env: {...process.env, CURRENT_DIR: temporaryDirectory},
        }
      );
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        2,
        process.execPath,
        [
          ...process.execArgv,
          '/path/to/if-run',
          '-m',
          manifestPath,
          '-o',
          executedManifest,
        ],
        {stdio: 'ignore'}
      );
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        3,
        process.execPath,
        [
          ...process.execArgv,
          '/path/to/if-diff',
          '-s',
          executedManifest,
          '-t',
          manifestPath,
        ],
        {stdio: 'inherit'}
      );
    });

    it('successfully executes with env-var CURRENT_DIR.', async () => {
      process.env.CURRENT_DIR = path.resolve('src');
      process.argv[1] = '/path/to/if-check/index.js';
      const manifest = './__mocks__/mock-manifest.yaml';

      await executeCommands(manifest);

      const manifestPath = path.resolve(process.env.CURRENT_DIR!, manifest);
      const temporaryDirectory = getTemporaryDirectory();
      const executedManifest = path.join(
        temporaryDirectory,
        're-mock-manifest.yaml'
      );

      expect.assertions(5);
      expect(logSpy).toHaveBeenCalledWith(
        '✔ if-check successfully verified mock-manifest.yaml\n'
      );
      expect(mockExecFileSync).toHaveBeenCalledTimes(3);
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        1,
        process.execPath,
        [...process.execArgv, '/path/to/if-env', '-m', manifestPath, '--cwd'],
        {
          stdio: 'ignore',
          env: {...process.env, CURRENT_DIR: temporaryDirectory},
        }
      );
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        2,
        process.execPath,
        [
          ...process.execArgv,
          '/path/to/if-run',
          '-m',
          manifestPath,
          '-o',
          executedManifest,
        ],
        {stdio: 'ignore'}
      );
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        3,
        process.execPath,
        [
          ...process.execArgv,
          '/path/to/if-diff',
          '-s',
          executedManifest,
          '-t',
          manifestPath,
        ],
        {stdio: 'inherit'}
      );
    });

    it('successfully executes if the entry-point ends with /index.ts.', async () => {
      process.argv[1] = '/path/to/if-check/index.ts';
      const manifest = './src/__mocks__/mock-manifest.yaml';

      await executeCommands(manifest);

      const manifestPath = path.resolve(manifest);
      const temporaryDirectory = getTemporaryDirectory();
      const executedManifest = path.join(
        temporaryDirectory,
        're-mock-manifest.yaml'
      );

      expect.assertions(5);
      expect(logSpy).toHaveBeenCalledWith(
        '✔ if-check successfully verified mock-manifest.yaml\n'
      );
      expect(mockExecFileSync).toHaveBeenCalledTimes(3);
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        1,
        process.execPath,
        [...process.execArgv, '/path/to/if-env', '-m', manifestPath, '--cwd'],
        {
          stdio: 'ignore',
          env: {...process.env, CURRENT_DIR: temporaryDirectory},
        }
      );
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        2,
        process.execPath,
        [
          ...process.execArgv,
          '/path/to/if-run',
          '-m',
          manifestPath,
          '-o',
          executedManifest,
        ],
        {stdio: 'ignore'}
      );
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        3,
        process.execPath,
        [
          ...process.execArgv,
          '/path/to/if-diff',
          '-s',
          executedManifest,
          '-t',
          manifestPath,
        ],
        {stdio: 'inherit'}
      );
    });

    it('successfully executes if the entry-point without extension.', async () => {
      process.argv[1] = '/path/to/if-check/index';
      const manifest = './src/__mocks__/mock-manifest.yaml';

      await executeCommands(manifest);

      const manifestPath = path.resolve(manifest);
      const temporaryDirectory = getTemporaryDirectory();
      const executedManifest = path.join(
        temporaryDirectory,
        're-mock-manifest.yaml'
      );

      expect.assertions(5);
      expect(logSpy).toHaveBeenCalledWith(
        '✔ if-check successfully verified mock-manifest.yaml\n'
      );
      expect(mockExecFileSync).toHaveBeenCalledTimes(3);
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        1,
        process.execPath,
        [...process.execArgv, '/path/to/if-env', '-m', manifestPath, '--cwd'],
        {
          stdio: 'ignore',
          env: {...process.env, CURRENT_DIR: temporaryDirectory},
        }
      );
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        2,
        process.execPath,
        [
          ...process.execArgv,
          '/path/to/if-run',
          '-m',
          manifestPath,
          '-o',
          executedManifest,
        ],
        {stdio: 'ignore'}
      );
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        3,
        process.execPath,
        [
          ...process.execArgv,
          '/path/to/if-diff',
          '-s',
          executedManifest,
          '-t',
          manifestPath,
        ],
        {stdio: 'inherit'}
      );
    });

    it('successfully executes if the entry-point without /index.[jt]s.', async () => {
      process.argv[1] = '/path/to/if-check';
      const manifest = './src/__mocks__/mock-manifest.yaml';

      await executeCommands(manifest);

      const manifestPath = path.resolve(manifest);
      const temporaryDirectory = getTemporaryDirectory();
      const executedManifest = path.join(
        temporaryDirectory,
        're-mock-manifest.yaml'
      );

      expect.assertions(5);
      expect(logSpy).toHaveBeenCalledWith(
        '✔ if-check successfully verified mock-manifest.yaml\n'
      );
      expect(mockExecFileSync).toHaveBeenCalledTimes(3);
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        1,
        process.execPath,
        [...process.execArgv, '/path/to/if-env', '-m', manifestPath, '--cwd'],
        {
          stdio: 'ignore',
          env: {...process.env, CURRENT_DIR: temporaryDirectory},
        }
      );
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        2,
        process.execPath,
        [
          ...process.execArgv,
          '/path/to/if-run',
          '-m',
          manifestPath,
          '-o',
          executedManifest,
        ],
        {stdio: 'ignore'}
      );
      expect(mockExecFileSync).toHaveBeenNthCalledWith(
        3,
        process.execPath,
        [
          ...process.execArgv,
          '/path/to/if-diff',
          '-s',
          executedManifest,
          '-t',
          manifestPath,
        ],
        {stdio: 'inherit'}
      );
    });

    describe('when there are files next to the manifest: ', () => {
      const files = {
        'package.json': '{"name": "keep-me"}',
        're-manifest.yaml': 'name: keep-me',
        'node_modules/keep-me/index.js': 'module.exports = 1;',
      };
      let directory: string;
      let manifest: string;

      /**
       * Reads the files next to the manifest.
       */
      const readFiles = () =>
        Object.fromEntries(
          Object.keys(files).map(file => [
            file,
            fs.readFileSync(path.join(directory, file), 'utf-8'),
          ])
        );

      /**
       * Generates the same files as the real commands and fails on the given one.
       */
      const mockCommands = (failingCommand?: string) =>
        mockExecFileSync.mockImplementation((_node, args, options) => {
          if (args.includes('/path/to/if-env')) {
            const folder = args.includes('--cwd')
              ? options.env.CURRENT_DIR
              : directory;
            const packageJson = path.join(folder, 'package.json');

            if (!fs.existsSync(packageJson)) {
              fs.rmSync(path.join(folder, 'node_modules'), {
                recursive: true,
                force: true,
              });
            }

            fs.writeFileSync(packageJson, '{}');
          }

          if (args.includes('/path/to/if-run')) {
            const output = args[args.indexOf('-o') + 1].replace(/\.yaml$/, '');
            fs.writeFileSync(`${output}.yaml`, 'name: generated');
          }

          if (failingCommand && args.includes(`/path/to/${failingCommand}`)) {
            throw new Error(`${failingCommand} failed`);
          }
        });

      beforeEach(() => {
        process.argv[1] = '/path/to/if-check/index.js';
        directory = fs.mkdtempSync(path.join(os.tmpdir(), 'if-check-test-'));
        manifest = path.join(directory, 'manifest.yaml');
        fs.mkdirSync(path.join(directory, 'node_modules/keep-me'), {
          recursive: true,
        });
        Object.entries(files).forEach(([file, content]) =>
          fs.writeFileSync(path.join(directory, file), content)
        );
      });

      afterEach(() => {
        mockExecFileSync.mockReset();
        fs.rmSync(directory, {recursive: true});
      });

      it('keeps them unchanged if the verification succeeds.', async () => {
        mockCommands();

        await executeCommands(manifest);

        expect.assertions(2);
        expect(readFiles()).toEqual(files);
        expect(fs.existsSync(getTemporaryDirectory())).toBe(false);
      });

      it('keeps `node_modules` if there is no `package.json`.', async () => {
        fs.rmSync(path.join(directory, 'package.json'));
        mockCommands();

        await executeCommands(manifest);

        expect.assertions(2);
        expect(fs.readdirSync(directory).sort()).toEqual([
          'node_modules',
          're-manifest.yaml',
        ]);
        expect(
          fs.existsSync(path.join(directory, 'node_modules/keep-me/index.js'))
        ).toBe(true);
      });

      it.each(['if-env', 'if-run', 'if-diff'])(
        'keeps them unchanged if `%s` fails.',
        async command => {
          mockCommands(command);

          expect.assertions(3);
          await expect(executeCommands(manifest)).rejects.toThrow(
            `${command} failed`
          );
          expect(readFiles()).toEqual(files);
          expect(fs.existsSync(getTemporaryDirectory())).toBe(false);
        }
      );
    });
  });
});
