Written against v0.1.0.

One entry per symptom, as you meet it: the message or behavior, its cause, and the fix.

- [A collection listing fails with "Undefined array key 0"](#a-collection-listing-fails-with-undefined-array-key-0)
- [A blueprint change has no effect](#a-blueprint-change-has-no-effect)
- [Fixed](#fixed)

## A collection listing fails with "Undefined array key 0"

Listing the collection's blueprints fails with:

```text
Undefined array key 0
```

**Cause:** the host has not applied the `statamic/cms` patch that lets a collection list blueprints from an added namespace.

**Fix:** apply `statamic-blueprint-namespace-slash.patch` from [`UAMS-Web/patches-statamic-cms`](https://github.com/UAMS-Web/patches-statamic-cms), the way the README describes, then reload.

## A blueprint change has no effect

An edit to the add-on's blueprint does not show in the Control Panel.

**Cause:** an override saved from the Control Panel sits in the host's `resources/blueprints/vendor/collections/geographic_locations/` and wins over the add-on's copy.

**Fix:** delete the override file, or change the blueprint through the Control Panel.

## Fixed

Problems fixed in a release stay here, with the release that fixed them, instead of being deleted.
