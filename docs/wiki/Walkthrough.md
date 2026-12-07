Written against v0.1.2.

By the end of this page the `geographic_locations` collection edits with the add-on's blueprint, and an entry of another collection can point at a location.

It assumes the add-on is installed (see [Installation (README)](https://github.com/UAMS-Web/aether-geography#installation)) in a Statamic 6.35 or later site that already has a `geographic_locations` collection and the `statamic/cms` patch the README names.

## 1. Open a location

In the Control Panel, open Collections, then Geographic Locations, then an entry. The form is the add-on's `geographic_location` blueprint: a title, a dateline, a schema object, and the shared schema fields, with the slug in the sidebar. The host keeps the collection's definition and its entries; only the blueprint comes from the add-on.

## 2. Pick a location from another entry

Open an entry whose blueprint uses the `aether-geography::uamsweb_creativework_location` fieldset (see [Task guide](Task-guide.md)). It shows two fields: where the work was created, and the locations the content depicts or describes. Each picks entries from `geographic_locations`.

**Note:** both fields pick existing entries and do not create one. Create the location in the collection first.

## Go further

- [Task guide](Task-guide.md): add the fieldset to a blueprint.
- [Reference](Reference.md): every field the add-on serves.
