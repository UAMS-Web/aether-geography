import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { floorOf, isFloor } from './statamic-floor.mjs'

// The `Compatibility (lowest statamic/cms)` job passed while testing the locked version (#88). These
// hold the job to the step that lowers it and the step that checks what it got.
const read = (path) => readFileSync(join(import.meta.dirname, '..', path), 'utf8')

describe('the lowest statamic/cms job', () => {
    it('lowers statamic/cms and then checks the result, before anything is tested', () => {
        const commands = parse(read('.github/workflows/ci.yml'))
            .jobs['compatibility-lowest'].steps.map((step) => step.run)
            .filter(Boolean)

        expect(commands).toEqual([
            'composer update statamic/cms --prefer-lowest --with-all-dependencies --no-interaction --no-progress',
            'node scripts/statamic-floor.mjs',
            'composer stan',
            'composer test',
        ])
    })

    it('reads a floor from the constraint composer.json declares', () => {
        expect(floorOf(JSON.parse(read('composer.json')).require['statamic/cms'])).toMatch(/^\d+\.\d+\.\d+$/)
    })
})

describe('the floor helpers', () => {
    it.each([
        ['^6.35', '6.35.0'],
        ['^6.43.2', '6.43.2'],
    ])('reads %s as %s', (constraint, floor) => {
        expect(floorOf(constraint)).toBe(floor)
    })

    it.each([['>=6.35'], ['6.43.2'], ['^6.35 || ^7.0'], [undefined]])('refuses %s', (constraint) => {
        expect(() => floorOf(constraint)).toThrow()
    })

    it('tells the floor from any other version', () => {
        expect(isFloor('v6.43.2', '6.43.2')).toBe(true)
        expect(isFloor('v6.44.0', '6.43.2')).toBe(false)
        expect(isFloor(undefined, '6.43.2')).toBe(false)
    })
})
