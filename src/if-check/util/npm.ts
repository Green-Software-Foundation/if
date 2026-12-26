import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import * as path from 'node:path';
import {execFileSync, type ExecFileSyncOptions} from 'child_process';
import {getFileName} from '../../common/util/fs';
import {STRINGS} from '../config';

const {IF_CHECK_VERIFIED} = STRINGS;

/**
 * Executes a single Impact Framework command.
 */
const executeCommand = (
  command: string,
  args: readonly string[],
  executionOptions: ExecFileSyncOptions
) => {
  const commandPath = process.argv[1].replace(
    /(?<=[/\\])if-check(?:[/\\]index(?:\.[jt]s)?)?$/,
    command
  );

  return execFileSync(
    process.execPath,
    [...process.execArgv, commandPath, ...args],
    executionOptions
  );
};

/**
 * Executes a series of Impact Framework commands based on the provided manifest file.
 */
export const executeCommands = async (manifest: string) => {
  // Get fullpath of the manifest
  if (!path.isAbsolute(manifest)) {
    manifest = path.resolve(process.env.CURRENT_DIR || process.cwd(), manifest);
  }
  const manifestFileName = getFileName(manifest);
  // Create a temporary directory to not change the files next to the manifest
  const temporaryDirectory = await mkdtemp(path.join(tmpdir(), 'if-check-'));
  // Create a path for the executed manifest file
  const executedManifest = path.join(
    temporaryDirectory,
    `re-${manifestFileName}.yaml`
  );

  try {
    // Execute the if-env command in the temporary directory
    executeCommand('if-env', ['-m', manifest, '--cwd'], {
      stdio: 'ignore',
      env: {...process.env, CURRENT_DIR: temporaryDirectory},
    });

    // Execute the if-run command
    executeCommand('if-run', ['-m', manifest, '-o', executedManifest], {
      stdio: 'ignore',
    });

    // Execute the if-diff command
    executeCommand('if-diff', ['-s', executedManifest, '-t', manifest], {
      stdio: 'inherit',
    });
  } finally {
    // Remove the generated files
    await rm(temporaryDirectory, {recursive: true, force: true});
  }

  console.log(IF_CHECK_VERIFIED(path.basename(manifest)));
};
