import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'

// The workflows call the shared job chain in UAMS-Web/uams-ci-workflows, and the header of ci.yml
// states the contract (#9): `uses:` names a release tag, never a branch, so a change to the chain
// reaches this repository only when the tag here moves, and the `checks` call passes
// `linux-only: true` and `mutate-paths: src`. Release 0.17.0 of the chain flips the default of
// `linux-only`, so a call that loses the input runs differently under a newer tag with every
// check still green. Nothing else reads these values.
const CHAIN = 'UAMS-Web/uams-ci-workflows/'
// A release tag of a workflow file in the chain: `<owner>/<repo>/.github/workflows/<file>@vMAJOR.MINOR.PATCH`
const TAGGED = /^UAMS-Web\/uams-ci-workflows\/\.github\/workflows\/[\w.-]+\.yml@v\d+\.\d+\.\d+$/

/**
 * The path of a workflow file in this repository.
 *
 * @param {string} file The workflow's file name.
 * @returns {string} Its path under `.github/workflows/`.
 */
function workflowPath(file) {
    return join(import.meta.dirname, '..', '.github', 'workflows', file)
}

/**
 * The `uses:` references to the shared chain that are not a release tag of a workflow file.
 *
 * @param {string} source The workflow's YAML.
 * @returns {{ calls: number, notTagged: string[] }} How many jobs call the chain, and the references that are not pinned to a release tag.
 */
export function chainCalls(source) {
    const jobs = parse(source)?.jobs
    if (jobs === null || typeof jobs !== 'object') {
        throw new Error('workflow has no jobs mapping')
    }

    const references = Object.values(jobs)
        .map((job) => job?.uses)
        .filter((uses) => typeof uses === 'string' && uses.startsWith(CHAIN))

    return { calls: references.length, notTagged: references.filter((uses) => !TAGGED.test(uses)) }
}

/**
 * The inputs the `checks` call must pass that it does not pass with the required value, and the
 * input it must not pass: `mutate: false`, which switches the mutation jobs off (#10).
 *
 * @param {string} source The ci.yml YAML.
 * @returns {string[]} Each input name that is missing or wrong; empty when the call is as required.
 */
export function chainInputProblems(source) {
    const inputs = parse(source)?.jobs?.checks?.with ?? {}
    const required = { 'linux-only': true, 'mutate-paths': 'src' }

    const wrong = Object.entries(required)
        .filter(([name, value]) => inputs[name] !== value)
        .map(([name]) => name)

    return inputs.mutate === false ? [...wrong, 'mutate'] : wrong
}

/**
 * Whether the `mutate` script of a composer manifest fails on a surviving or uncovered mutant.
 * Pest exits `0` on one unless `--min` is given: with an untested method added to `src/`,
 * `composer mutate` exited `0` and `composer mutate -- --min=100` exited `1` (#10).
 *
 * @param {string} source The composer.json text.
 * @returns {boolean} True when a command of the script carries `--min=100`.
 */
export function mutateScriptGates(source) {
    const script = JSON.parse(source)?.scripts?.mutate ?? []

    return [script].flat().some((command) => typeof command === 'string' && /(^|\s)--min=100(\s|$)/.test(command))
}

const CALL = (uses, inputs = '') => `jobs:\n  checks:\n    uses: ${uses}\n${inputs}`
const TAG = 'UAMS-Web/uams-ci-workflows/.github/workflows/ci.yml@v0.18.0'

describe('the shared chain call', () => {
    for (const file of ['ci.yml', 'pr-body-checks.yml']) {
        it(`${file} calls the chain at a release tag`, () => {
            const { calls, notTagged } = chainCalls(readFileSync(workflowPath(file), 'utf8'))

            // At least one call, or the empty list below would say nothing
            expect(calls).toBeGreaterThan(0)
            expect(notTagged).toEqual([])
        })
    }

    it('ci.yml passes linux-only and mutate-paths as required, and does not switch mutate off', () => {
        expect(chainInputProblems(readFileSync(workflowPath('ci.yml'), 'utf8'))).toEqual([])
    })

    it('composer mutate fails on a surviving mutant', () => {
        expect(mutateScriptGates(readFileSync(join(import.meta.dirname, '..', 'composer.json'), 'utf8'))).toBe(true)
    })
})

describe('the chain-call checks themselves', () => {
    it('accepts a release tag', () => {
        expect(chainCalls(CALL(TAG))).toEqual({ calls: 1, notTagged: [] })
    })

    it.each([
        ['a branch', 'UAMS-Web/uams-ci-workflows/.github/workflows/ci.yml@main'],
        ['a commit', 'UAMS-Web/uams-ci-workflows/.github/workflows/ci.yml@1f64891ac33c5674c4bdfed47dc851a457e15853'],
        ['a floating major tag', 'UAMS-Web/uams-ci-workflows/.github/workflows/ci.yml@v0'],
        ['no ref', 'UAMS-Web/uams-ci-workflows/.github/workflows/ci.yml'],
    ])('flags %s', (_name, uses) => {
        expect(chainCalls(CALL(uses))).toEqual({ calls: 1, notTagged: [uses] })
    })

    it('does not count a call to another repository', () => {
        expect(chainCalls(CALL('actions/checkout@v7')).calls).toBe(0)
    })

    it('finds both inputs when they are as required', () => {
        expect(chainInputProblems(CALL(TAG, '    with:\n      linux-only: true\n      mutate-paths: src\n'))).toEqual([])
    })

    it.each([
        ['linux-only missing', '    with:\n      mutate-paths: src\n', ['linux-only']],
        ['linux-only false', '    with:\n      linux-only: false\n      mutate-paths: src\n', ['linux-only']],
        ['linux-only a string', '    with:\n      linux-only: "true"\n      mutate-paths: src\n', ['linux-only']],
        ['mutate-paths changed', '    with:\n      linux-only: true\n      mutate-paths: lib\n', ['mutate-paths']],
        ['no with block', '', ['linux-only', 'mutate-paths']],
        ['mutate false', '    with:\n      linux-only: true\n      mutate: false\n      mutate-paths: src\n', ['mutate']],
    ])('flags %s', (_name, inputs, expected) => {
        expect(chainInputProblems(CALL(TAG, inputs))).toEqual(expected)
    })

    it('accepts a mutate script that carries --min=100', () => {
        expect(mutateScriptGates('{"scripts":{"mutate":["Composer\\\\Config::disableProcessTimeout","@php vendor/bin/pest --mutate --path=src --min=100"]}}')).toBe(true)
        expect(mutateScriptGates('{"scripts":{"mutate":"pest --mutate --min=100"}}')).toBe(true)
    })

    it.each([
        ['no --min', '{"scripts":{"mutate":["@php vendor/bin/pest --mutate --path=src"]}}'],
        ['a lower floor', '{"scripts":{"mutate":["@php vendor/bin/pest --mutate --min=90"]}}'],
        ['--min=1000, which only starts with the floor', '{"scripts":{"mutate":["@php vendor/bin/pest --mutate --min=1000"]}}'],
        ['no mutate script', '{"scripts":{}}'],
    ])('flags a mutate script with %s', (_name, manifest) => {
        expect(mutateScriptGates(manifest)).toBe(false)
    })
})
