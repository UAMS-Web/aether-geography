<?php

declare(strict_types=1);

use UAMSWeb\Aether\Geography\ServiceProvider;

/**
 * The add-on's code ships no debugging or code-evaluating call.
 *
 * `arch()` is static and reads direct references only: a class name built in a string, or reached
 * by dynamic dispatch, is not seen, and a green result here says nothing about behavior. It also
 * cannot see a class or function that is not installed, so no rule on the host site's `App\`
 * classes, or on a debugging helper such as `ray()`, can fire in this standalone suite.
 *
 * @command  vendor/bin/pest tests/Unit/BoundaryTest.php
 */
arch('the add-on calls no debugging or code-evaluating function')
    ->expect('UAMSWeb\Aether\Geography')
    ->not->toUse(['die', 'dd', 'dump', 'eval', 'exit', 'var_dump'])
    ->ignoring('UAMSWeb\Aether\Geography\Tests');

// Control for the expectation above: the matcher sees a function call where one is made
arch('the boundary check sees a function call where one is made')
    ->expect(ServiceProvider::class)
    ->toUse('dirname');
