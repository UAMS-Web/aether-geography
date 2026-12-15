<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Validator;
use Statamic\Facades\Blueprint;
use Statamic\Facades\Collection;
use Statamic\Facades\Fieldset;
use Statamic\Facades\Scope;
use Statamic\Fields\Blueprint as StatamicBlueprint;
use Statamic\Fields\Field;
use Statamic\Fields\FieldsetRepository;
use UAMSWeb\Aether\Geography\ServiceProvider;

/**
 * The geographic locations blueprint and the creative work location fieldset are
 * served from the add-on (UAMS-Web/aether-geography#5).
 *
 * The collection blueprint keeps its handle and is served as the collection's own.
 * The fieldset is served as `aether-geography::uamsweb_creativework_location`, the
 * namespace Statamic gives an add-on's `resources/fieldsets/`, and keeps its field
 * handles.
 *
 * The host's own `uamsweb_schema_basic` fieldset, which the blueprint imports, is
 * stood in for by `tests/Fixtures/HostFieldsets/`.
 *
 * @command  vendor/bin/pest tests/Integration/GeographicLocationsBlueprintTest.php
 */
beforeEach(function (): void {
    // Read host fieldsets from the stand-ins, as the host would from its own directory
    app(FieldsetRepository::class)->setDirectory(__DIR__.'/../Fixtures/HostFieldsets');
});

it("serves the geographic_locations blueprint under the collection's own namespace", function (): void {
    // Make the collection, as the host's content does
    Collection::make('geographic_locations')->save();

    // List the blueprints the collection finds
    $listed = Collection::findByHandle('geographic_locations')?->entryBlueprints();
    if (! $listed instanceof Illuminate\Support\Collection) {
        throw new LogicException('The geographic_locations collection listed no blueprints.');
    }

    expect($listed->map(fn (mixed $found): ?string => $found instanceof StatamicBlueprint ? $found->handle() : null)->all())->toBe(['geographic_location'])
        ->and(Blueprint::in('collections/geographic_locations')->keys()->all())->toBe(['geographic_location']);
});

it('reads the collection blueprint from the add-on directory', function (): void {
    // Read the directory registered for the collection
    $registered = Blueprint::getAdditionalNamespaces()->get('collections.geographic_locations');
    if (! is_string($registered)) {
        throw new LogicException('No directory is registered for the geographic_locations collection.');
    }

    expect(realpath($registered))->toBe(realpath(__DIR__.'/../../resources/collection-blueprints/geographic_locations'))
        ->and(ServiceProvider::collectionBlueprintPath('geographic_locations'))->toBe($registered)
        ->and(ServiceProvider::COLLECTION_BLUEPRINT_DIRECTORIES)->toBe(['geographic_locations']);
});

it('keeps the blueprint fields, which import the host fieldset by its bare handle', function (): void {
    // Make the collection, then read the blueprint as it serves it
    Collection::make('geographic_locations')->save();
    $blueprint = Collection::findByHandle('geographic_locations')?->entryBlueprint('geographic_location');
    if (! $blueprint instanceof StatamicBlueprint) {
        throw new LogicException('The geographic_locations blueprint is not served.');
    }

    // Expect the blueprint's fields in order, with the host fieldset's own fields not among them
    expect($blueprint->fields()->all()->keys()->all())->toBe(['title', 'dateline', 'schema_object', 'slug'])
        // Expect the host fieldset imported by its bare handle
        ->and((string) file_get_contents(__DIR__.'/../../resources/collection-blueprints/geographic_locations/geographic_location.yaml'))
        ->toContain('import: uamsweb_schema_basic
');
});

it('serves the creative work location fieldset under the add-on namespace', function (): void {
    expect(Fieldset::find('aether-geography::uamsweb_creativework_location'))->not->toBeNull()
        ->and(Fieldset::find('uamsweb_creativework_location'))->toBeNull();
});

it('keeps the fieldset field handles and the collection each field picks from', function (): void {
    // Read the fieldset's fields by handle
    $fieldset = Fieldset::find('aether-geography::uamsweb_creativework_location');
    $fields = $fieldset?->fields()->all();
    if ($fields === null) {
        throw new LogicException('The creative work location fieldset is not served.');
    }

    expect($fields->keys()->all())->toBe(['geographic_location', 'geographic_location_content'])
        ->and($fields->map(fn (mixed $field): mixed => $field instanceof Field ? $field->get('collections') : null)->values()->all())->toBe([['geographic_locations'], ['geographic_locations']]);
});

it('serves the files byte for byte as they were in uams-statamic@503604c', function (string $path, string $sha256): void {
    // Hash the add-on's copy of the file moved from the host
    expect(hash_file('sha256', __DIR__.'/../../'.$path))->toBe($sha256);
})->with([
    'blueprint' => ['resources/collection-blueprints/geographic_locations/geographic_location.yaml', '4aa8c9e9c28ec99aef511570fb4c399175789e1937a03898f4403340f757c765'],
    'fieldset' => ['resources/fieldsets/uamsweb_creativework_location.yaml', '71f0789ece5dc96f4875b230f9491e22fab6887ae2efdfd29e290bb9204549b9'],
]);

it('registers the picker scope and the validation rule the blueprint names once aether-enums boots', function (): void {
    // Read the scope and the rule off the blueprint, rather than restating the names here
    $yaml = (string) file_get_contents(__DIR__.'/../../resources/collection-blueprints/geographic_locations/geographic_location.yaml');
    expect(preg_match_all('/^\s*- (entries_by_schema_type_\w+)$/m', $yaml, $scopes))->toBe(1)
        ->and(preg_match_all("/^\s*- 'entry_schema_type_in:\w+'$/m", $yaml, $rules))->toBe(1);

    // Ask Statamic for the scope
    $scope = Scope::find($scopes[1][0]);

    // Run the rule on an id no entry has, which fails the check, where an unregistered rule throws
    $validator = Validator::make(['schema_object' => ['no-such-entry']], ['schema_object' => 'entry_schema_type_in:AdministrativeArea']);

    expect($scope)->not->toBeNull()
        ->and($validator->fails())->toBeTrue();
});
