import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'

// A push run of ci.yml is keyed on its commit (#91). Keyed on the ref, pushes to `main` share one
// group and GitHub cancels a queued run when a later one is queued, leaving that commit with no
// passing `CI` run to be released from.
const { concurrency } = parse(readFileSync(join(import.meta.dirname, '..', '.github', 'workflows', 'ci.yml'), 'utf8'))

describe('the ci.yml concurrency group', () => {
    it('keys a pull request on its ref and every other run on the commit', () => {
        expect(concurrency.group).toBe("${{ github.workflow }}-${{ github.event_name == 'pull_request' && github.ref || github.sha }}")
    })

    it('cancels a stale run for a pull request only', () => {
        expect(concurrency['cancel-in-progress']).toBe("${{ github.event_name == 'pull_request' }}")
    })
})
