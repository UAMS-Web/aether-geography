Written against v0.1.2.

A blueprint in the host site needs the two location fields (where a work was created, and the locations its content depicts).

## Steps

1. In the blueprint's YAML, add a field that imports the fieldset, or reference one of its fields by handle: `aether-geography::uamsweb_creativework_location.geographic_location`.
2. Reload the entry form in the Control Panel and confirm the field picks from Geographic Locations.
3. Save an entry with a location chosen and read it back: the field stores the location entry's id.

## Reference

- [Reference](Reference.md): the fieldset's two fields, their handles and what each picks.
