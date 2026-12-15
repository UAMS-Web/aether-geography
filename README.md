# Aether Geography

The geographic locations collection for the Aether ecosystem, as a Statamic add-on (`uams-web/aether-geography`).

This README describes only what exists, and grows with the add-on.

## What it holds

- The `geographic_location` blueprint of the `geographic_locations` collection, served as the collection's own, with its handles unchanged. The host keeps the collection's definition and its entries.
- The `uamsweb_creativework_location` fieldset, served as `aether-geography::uamsweb_creativework_location`. Its two fields, `geographic_location` and `geographic_location_content`, pick entries from `geographic_locations`; a host blueprint or fieldset references them as `aether-geography::uamsweb_creativework_location.geographic_location`.

Serving a collection's blueprint from an add-on needs the `statamic/cms` patch in [`UAMS-Web/patches-statamic-cms`](https://github.com/UAMS-Web/patches-statamic-cms) (`statamic-blueprint-namespace-slash.patch`), which a host applies the way `aether-people`'s host does.

## Requirements

- PHP 8.4 or later
- Statamic 6.43.2 or later
- [`uams-web/aether-enums`](https://github.com/UAMS-Web/aether-enums) `0.3.0` or later (below `1.0`), installed with the add-on: it supplies the query scope and validation rule the blueprint's `schema_object` field names

## Installation

```bash
composer require uams-web/aether-geography
```

The provider is discovered through `extra.laravel.providers`, so no further registration is needed. To publish the configuration file to the host's `config/` directory:

```bash
php artisan vendor:publish --tag=aether-geography-config
```

## License

MIT. See [`LICENSE`](LICENSE).

## Development

Developing against a host application is covered in [the development guide](docs/DEVELOPMENT.md), and the Packagist and Marketplace steps in [the submission checklist](docs/SUBMISSION.md). The reasoning behind the add-on's structure is in [the decision log](docs/DECISIONS.md).
