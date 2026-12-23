# Maps

Maps connects Aides to Apple Maps on a Mac you select. It requires Aides 0.8.1 or later and the Apple host capability v1 on both the client and server. Production installations use the signed Aides catalog.

## Access

Choose the Area, Mac and actions to allow. The host checks the binding and requests approval for each operation. Searches send a place name or address to Apple Maps. Route previews send two distinct coordinates and a walking or driving preference. Search results and routes belong on the native map, with its Apple attribution and legal links intact.

Current location and opening a destination are separate, optional View actions. Enabling current location can prompt for system permission on the selected Mac. If denied, leave that action unchecked and use a manually chosen point. Opening Maps hands off one destination on the selected Mac. Check that Mac before repeating an uncertain handoff.

## Offline checks

Use Node.js 24.12 or later with the reviewed Aides components tools checkout. Set AIDES_COMPONENT_CLI to its absolute cli/index.mts path. Both workflows must use the same revision with map support.

~~~sh
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" test
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test 'test/**/*.test.{js,mjs,cjs,ts,mts,cts}'
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
unzip -t dist/*.zip
~~~

The cases are synthetic. They require no access to the device, network or real places.
