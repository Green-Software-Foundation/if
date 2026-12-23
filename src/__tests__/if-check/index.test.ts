import {IfCheck} from '../../if-check/index';
import {parseIfCheckArgs} from '../../if-check/util/args';
import {executeCommands} from '../../if-check/util/npm';
import {logStdoutFailMessage} from '../../if-check/util/helpers';

jest.mock('../../if-check/util/args', () => ({
  parseIfCheckArgs: jest.fn(),
}));
jest.mock('../../if-check/util/npm', () => ({
  executeCommands: jest.fn(),
}));
jest.mock('../../if-check/util/helpers', () => ({
  logStdoutFailMessage: jest.fn(),
}));
jest.mock('../../common/util/debug-logger', () => ({
  debugLogger: {overrideConsoleMethods: jest.fn()},
}));
jest.mock('../../common/util/logger', () => ({
  logger: {error: jest.fn()},
}));

describe('if-check/index: ', () => {
  const originalExitCode = process.exitCode;

  afterEach(() => {
    jest.clearAllMocks();
    process.exitCode = originalExitCode;
  });

  it('sets a non-zero exit code when manifest verification fails.', async () => {
    const error = new Error('verification failed');
    (parseIfCheckArgs as jest.Mock).mockResolvedValue({
      manifest: 'bad.yaml',
    });
    (executeCommands as jest.Mock).mockRejectedValue(error);

    await IfCheck();

    expect(executeCommands).toHaveBeenCalledWith('bad.yaml');
    expect(logStdoutFailMessage).toHaveBeenCalledWith(error, 'bad.yaml');
    expect(process.exitCode).toBe(1);
  });

  it('does not set a failing exit code when manifest verification succeeds.', async () => {
    (parseIfCheckArgs as jest.Mock).mockResolvedValue({
      manifest: 'good.yaml',
    });
    (executeCommands as jest.Mock).mockResolvedValue(undefined);

    await IfCheck();

    expect(executeCommands).toHaveBeenCalledWith('good.yaml');
    expect(logStdoutFailMessage).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(originalExitCode);
  });
});
