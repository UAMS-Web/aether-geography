// The `Compatibility (lowest statamic/cms)` job in ci.yml pulls `statamic/cms` to the lowest version
// its constraints allow. This exits 1 unless the version installed is the floor `composer.json`
// declares (#88): the job once passed while testing the locked version, because another package
// required it. Run from the repository root after the update.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

/**
 * The lowest version a caret constraint allows. Any other form is refused, so a constraint this
 * cannot read fails the job instead of being compared with the wrong version.
 *
 * @param {string} constraint The `statamic/cms` constraint, such as `^6.43.2`.
 * @returns {string} The floor, such as `6.43.2`.
 */
export function floorOf(constraint) {
    const match = /^\^(\d+)\.(\d+)(?:\.(\d+))?$/.exec(constraint ?? '')
    if (match === null) {
        throw new Error(`cannot derive a floor from the statamic/cms constraint: ${constraint}`)
    }

    return `${match[1]}.${match[2]}.${match[3] ?? '0'}`
}

/**
 * Whether an installed version, as Composer prints it, is the floor.
 *
 * @param {string} installed The installed version, such as `v6.43.2`.
 * @param {string} floor The floor, such as `6.43.2`.
 * @returns {boolean} True when they name the same version.
 */
export function isFloor(installed, floor) {
    return typeof installed === 'string' && installed.replace(/^v/, '') === floor
}

/**
 * Compare the installed `statamic/cms` with the declared floor.
 *
 * @returns {number} The exit status: 0 at the floor, 1 otherwise.
 */
function main() {
    const floor = floorOf(JSON.parse(readFileSync('composer.json', 'utf8')).require?.['statamic/cms'])
    // Read from Composer's own record: `composer` is a batch file on Windows, which cannot be spawned directly
    const { packages } = JSON.parse(readFileSync('vendor/composer/installed.json', 'utf8'))
    const installed = packages.find((entry) => entry.name === 'statamic/cms')?.version
    console.log(`statamic/cms installed: ${installed}; declared floor: ${floor}`)

    return isFloor(installed, floor) ? 0 : 1
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    process.exitCode = main()
}
