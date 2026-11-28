# Aether Geography

The geographic locations collection for the Aether ecosystem, as a Statamic add-on (`uams-web/aether-geography`).

This add-on is at setup: the package, its provider, its configuration file and its tooling are in place, and the collection itself is not built yet. This README describes only what exists, and grows with the add-on.

## Requirements

- PHP 8.4 or later
- Statamic 6.35 or later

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
