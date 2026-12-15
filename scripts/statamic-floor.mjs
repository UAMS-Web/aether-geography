// The `Compatibility (lowest statamic/cms)` job in ci.yml tests the lowest `statamic/cms` that
// `composer.json` allows (#88). Three commands, run from the repository root:
//
//   floor    print the lowest version the constraint allows
//   prepare  take `uams-web/patches-statamic-cms`, which requires the locked version exactly, out
//            of `composer.json`, and its `statamic/cms` patches out of `patches.json`
//   check    exit 1 unless the installed `statamic/cms` is the floor
//
// `prepare` rewrites both files, so it is for a runner or a throwaway copy, never a working tree.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const PINNING_PACKAGE = 'uams-web/patches-statamic-cms'

/**
 * The lowest version a caret constraint allows. Any other form is refused, so a constraint this
 * cannot read fails the job instead of testing the wrong version.
 *
 * @param {string} constraint The `statamic/cms` constraint, such as `^6.35`.
 * @returns {string} The floor, such as `6.35.0`.
 */
export function floorOf(constraint) {
    const match = /^\^(\d+)\.(\d+)(?:\.(\d+))?$/.exec(constraint ?? '')
    if (match === null) {
        throw new Error(`cannot derive a floor from the statamic/cms constraint: ${constraint}`)
    }

    return `${match[1]}.${match[2]}.${match[3] ?? '0'}`
}

/**
 * The two manifests without the pinning package and the `statamic/cms` patches it supplies.
 *
 * @param {object} manifest The decoded composer.json.
 * @param {object} patches The decoded patches.json.
 * @returns {{ manifest: object, patches: object }} Copies with both removed.
 */
export function withoutPinningPackage(manifest, patches) {
    if (manifest['require-dev']?.[PINNING_PACKAGE] === undefined) {
        throw new Error(`${PINNING_PACKAGE} is not in require-dev; this step has nothing to take out`)
    }

    const requireDev = { ...manifest['require-dev'] }
    delete requireDev[PINNING_PACKAGE]
    const remaining = { ...patches.patches }
    delete remaining['statamic/cms']

    return { manifest: { ...manifest, 'require-dev': requireDev }, patches: { ...patches, patches: remaining } }
}

/**
 * Whether an installed version, as Composer prints it, is the floor.
 *
 * @param {string} installed The installed version, such as `v6.35.0`.
 * @param {string} floor The floor, such as `6.35.0`.
 * @returns {boolean} True when they name the same version.
 */
export function isFloor(installed, floor) {
    return typeof installed === 'string' && installed.replace(/^v/, '') === floor
}

/**
 * Run one command against the manifests in the working directory.
 *
 * @param {string} command `floor`, `prepare` or `check`.
 * @returns {number} The exit status.
 */
function main(command) {
    const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
    const manifest = read('composer.json')
    const floor = floorOf(manifest.require?.['statamic/cms'])

    if (command === 'floor') {
        console.log(floor)

        return 0
    }

    if (command === 'prepare') {
        const result = withoutPinningPackage(manifest, read('patches.json'))
        writeFileSync('composer.json', `${JSON.stringify(result.manifest, null, 4)}\n`)
        writeFileSync('patches.json', `${JSON.stringify(result.patches, null, 4)}\n`)
        console.log(`Removed ${PINNING_PACKAGE} and the statamic/cms patches for this run.`)

        return 0
    }

    if (command === 'check') {
        const shown = JSON.parse(execFileSync('composer', ['show', 'statamic/cms', '--format=json'], { encoding: 'utf8' }))
        const installed = shown.versions?.[0]
        console.log(`statamic/cms installed: ${installed}; declared floor: ${floor}`)

        return isFloor(installed, floor) ? 0 : 1
    }

    console.error('usage: node scripts/statamic-floor.mjs floor|prepare|check')

    return 2
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    process.exitCode = main(process.argv[2])
}
