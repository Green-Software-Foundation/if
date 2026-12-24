import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

jest.mock('../../common/util/debug-logger', () => ({
  debugLogger: {
    overrideConsoleMethods: jest.fn(),
    setExecutingPluginName: jest.fn(),
  },
}));
jest.mock('../../common/util/logger', () => ({
  logger: {info: jest.fn(), error: jest.fn()},
}));

import {STRINGS} from '../../if-run/config';

const {EXITING_IF} = STRINGS;

const examples = path.resolve('manifests/examples/builtins/sci');

/** The first run also loads all builtins. */
jest.setTimeout(30000);

describe('if-run/index: ', () => {
  const originalArgv = process.argv;
  let directory: string;

  /**
   * Runs the command and returns the output manifest as it is when the command finishes.
   */
  const run = (manifest: string) =>
    new Promise<string>(resolve => {
      const output = path.join(directory, 'output');
      process.argv = ['node', 'if-run', '-m', manifest, '-o', output];

      jest.spyOn(console, 'info').mockImplementation(message => {
        if (message === EXITING_IF) {
          const file = `${output}.yaml`;
          resolve(fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : '');
        }
      });
      jest.isolateModules(() => require('../../if-run/index'));
    });

  beforeEach(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), 'if-run-'));
    jest.spyOn(console, 'debug').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    fs.rmSync(directory, {recursive: true});
    process.argv = originalArgv;
    process.exitCode = undefined;
  });

  it('sets a non-zero exit code and writes the output if the execution fails.', async () => {
    const output = await run(
      path.join(examples, 'failure-missing-input-param.yml')
    );

    expect(output).toContain('status: fail');
    expect(process.exitCode).toBe(1);
  });

  it('does not set the exit code if the execution succeeds.', async () => {
    const output = await run(path.join(examples, 'success.yml'));

    expect(output).toContain('status: success');
    expect(process.exitCode).toBeUndefined();
  });
});
