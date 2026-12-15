import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { COPY_DIRECTORY, PINNING_PACKAGE, floorOf, isFloor, withoutPinningPackage } from './statamic-floor.mjs'

// The `Compatibility (lowest statamic/cms)` job passed for months while testing the locked
// version (#88). These hold the job to the steps that lower it and check that they did.
const read = (path) => readFileSync(join(import.meta.dirname, '..', path), 'utf8')

describe('the lowest statamic/cms job', () => {
    const commands = parse(read('.github/workflows/ci.yml'))
        .jobs['compatibility-lowest'].steps.map((step) => step.run)
        .filter(Boolean)

    it('takes the pinning package out, lowers to the floor, and checks the result, in that order', () => {
        expect(commands.slice(0, 4)).toEqual([
            'node scripts/statamic-floor.mjs prepare',
            'composer patches-relock',
            `composer update statamic/cms ${PINNING_PACKAGE} --with "statamic/cms:$(node scripts/statamic-floor.mjs floor)" --prefer-lowest --with-all-dependencies --no-interaction --no-progress`,
            'node scripts/statamic-floor.mjs check',
        ])
    })

    it('reads a floor from the constraint composer.json declares', () => {
        expect(floorOf(JSON.parse(read('composer.json')).require['statamic/cms'])).toMatch(/^\d+\.\d+\.\d+$/)
    })

    it('takes the pinning package out of the real manifests and keeps every statamic/cms patch', () => {
        const before = [JSON.parse(read('composer.json')), JSON.parse(read('patches.json'))]
        const { manifest, patches, copies } = withoutPinningPackage(...before)
        const names = Object.keys(before[1].patches['statamic/cms'])

        expect(names.length).toBeGreaterThan(0)
        expect(Object.keys(patches.patches['statamic/cms'])).toEqual(names)
        // Removing the package deletes its files, so no patch may still point into it
        expect(JSON.stringify(patches.patches)).not.toContain(`vendor/${PINNING_PACKAGE}/`)
        expect(Object.values(patches.patches['statamic/cms'])).toEqual(copies.map(([, to]) => to))
        expect(copies.every(([from, to]) => to === `${COPY_DIRECTORY}/${from.split('/').pop()}`)).toBe(true)
        expect(patches.patches['pestphp/pest-plugin-mutate']).toEqual(before[1].patches['pestphp/pest-plugin-mutate'])
        expect(Object.keys(manifest['require-dev'])).not.toContain(PINNING_PACKAGE)
    })
})

describe('the floor helpers', () => {
    it.each([
        ['^6.35', '6.35.0'],
        ['^6.35.2', '6.35.2'],
    ])('reads %s as %s', (constraint, floor) => {
        expect(floorOf(constraint)).toBe(floor)
    })

    it.each([['>=6.35'], ['6.43.2'], ['^6.35 || ^7.0'], [undefined]])('refuses %s', (constraint) => {
        expect(() => floorOf(constraint)).toThrow()
    })

    it('tells the floor from any other version', () => {
        expect(isFloor('v6.35.0', '6.35.0')).toBe(true)
        expect(isFloor('v6.43.2', '6.35.0')).toBe(false)
        expect(isFloor(undefined, '6.35.0')).toBe(false)
    })

    it('fails when there is no pinning package to take out', () => {
        expect(() => withoutPinningPackage({ 'require-dev': {} }, { patches: {} })).toThrow()
    })

    it('fails when no statamic/cms patch comes from the pinning package', () => {
        const manifest = { 'require-dev': { [PINNING_PACKAGE]: '1.0.0' } }

        expect(() => withoutPinningPackage(manifest, { patches: {} })).toThrow()
    })
})
