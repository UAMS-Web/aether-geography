Written against v0.1.0.

What the add-on serves to a host: one collection blueprint and one fieldset. It has no configuration keys.

## The `geographic_location` blueprint

Served as the `geographic_locations` collection's own blueprint, with its handles unchanged.

| Handle | Type | Effect |
| --- | --- | --- |
| `title` | text, required | The location's name. |
| `dateline` | text | The dateline text, such as `LITTLE ROCK, Ark.`. |
| `schema_object` | entries, at most one | A `schema_objects` entry of schema type `AdministrativeArea`, when one exists. |
| `slug` | slug, required | In the sidebar; at most 200 characters. |

The blueprint also imports the host's `uamsweb_schema_basic` fieldset.

## The `uamsweb_creativework_location` fieldset

Served as `aether-geography::uamsweb_creativework_location`.

| Handle | Picks | Effect |
| --- | --- | --- |
| `geographic_location` | `geographic_locations` entries | Where the work was created, such as where a post was written or a photo taken. |
| `geographic_location_content` | `geographic_locations` entries | The locations the content depicts or describes. |

Both fields select across sites, are not localizable and do not create entries.

## Configuration

`config/aether-geography.php` returns an empty array: the add-on reads no setting. Publish it with `php artisan vendor:publish --tag=aether-geography-config`.

## Overrides

Saving the blueprint in the Control Panel writes an override to the host's `resources/blueprints/vendor/collections/geographic_locations/`, which wins over the add-on's copy.
