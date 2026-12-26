# Maps

## Overview

Maps helps you find a place and preview a route on a Mac you choose. It uses
Apple Maps and keeps results on a temporary map. You can plan a trip
without sharing your current location.

## Features

- Search for a place by name or look up a street address.
- Set the start and destination using results, the map center or coordinates.
- Preview walking or driving distance and travel time. To continue in Apple
  Maps, open the destination on the selected Mac. A preview never starts
  live navigation.
- Use the map in English or Simplified Chinese. The component has no
  background jobs, location history, export, scripts or alternate provider.

## Getting started

1. After installing Maps, add it to an Area. Select the Mac that will
   make requests and enable the Apple Maps actions you need. Connect the
   Maps View to that source. Check the Mac shown above the map.
2. Enter a name and choose **Search places**, or enter an address and choose
   **Find address**. Compare the markers and addresses. If there are no
   results, refine the query or set the point manually.
3. Select **Start** or **Destination** and click **Choose point** on a result.
   You can also pan the map and choose **Use map center**, or enter latitude and longitude
   and choose **Use coordinates**. Set the other point the same way.
4. With two distinct points set, choose **Walking** or **Driving**, then
   **Preview route**. If a route is unavailable, check the points and mode
   before requesting another preview. Choose **Clear map** when finished.

## Examples

**Compare two places with the same name.** In this fictional example,
two markers are labeled “Aster Hall.” Use the addresses to select
1 West Sample Road as the start and 1 East Sample Road as the destination.
The example walking route takes 16 minutes and covers about 1.3 km.

**Find a place in Chat.** Try “Find Boston Public Library in Apple Maps.”
After approval, open the latest turn’s task details on the requesting
device to see the temporary map.
Chat can request a place search, address lookup or route preview. The
assistant receives a receipt without map results. For sensitive locations,
use the View to keep addresses out of chat messages.

**Preview a route in Chat.** Supply two distinct coordinates and a travel
mode. For example, “Use Apple Maps to preview a walk from 12.125, -34.25 to
12.13, -34.26.” These sample points may have no available route.
The preview stays on the requesting device for up to five minutes. It also
expires when you start another turn or revoke access. Approving on another
device does not send the map to that device.

If there are no results, check the place name or choose a point manually
in the Maps View. Reopening task details never repeats the search, requests
your location or launches another app.

## Requirements

Use Aides 0.8.3 or later with Apple host capability v1 and chat summary v1
on both the client and workspace server, a compatible map View and a Mac with network access
to Apple Maps. Route availability depends on the region and travel mode.
Manual point selection works with Location Services off.

## Permissions

The host checks the binding and requests approval for each operation.
Searches send the name or address to Apple Maps. Route previews send both
coordinates and the walking or driving preference. Keep results on the native
map with Apple attribution and legal links intact. See the
[Apple Maps service terms, Attachment 6](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/).

Only the View can request these two optional actions. Allow them separately.

- Use the selected Mac’s current location once. macOS may ask for permission
  on that Mac. If you decline, leave the action off and choose a point manually.
- Send one destination to Apple Maps on the selected Mac. If the outcome is unclear, check the
  selected Mac before trying again.

If the Mac goes offline or a grant changes, check that Mac and review access
before retrying.

## Development

Production installations require the signed Aides catalog. GitHub Releases
serve as version records only. The local archive below is for isolated tests.

### Offline checks

Use Node.js 24.12 or later with the reviewed Aides components tools checkout. Set AIDES_COMPONENT_CLI to its absolute cli/index.mts path. All workflow references must use the same revision with map and chat summary support.

~~~sh
node "$AIDES_COMPONENT_CLI" publication check --version 1.1.0
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test 'test/**/*.test.{js,mjs,cjs,ts,mts,cts}'
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
unzip -t dist/*.zip
~~~

The cases are synthetic. They require no access to the device, network or real places.

### Isolated host checks

Set AIDES_DEBUG_SERVER and AIDES_DESKTOP to isolated debug executables. Run the following from the repository root with the same tools checkout.

~~~sh
node "$(dirname "$AIDES_COMPONENT_CLI")/isolated.mts" dist/maps-1.1.0.zip
for state in normal empty error denied; do
  node "$AIDES_COMPONENT_CLI" preview component views/maps.json "$state" test/fixtures/preview.json zh-Hans
done
~~~

Offline previews check the declaration and synthetic fixture. Use the bound native View with a test provider to verify map behavior. Check two same-name candidates, address lookup, no results, unavailable routes, out-of-range coordinates, denied location and an uncertain handoff. Decline a request and revoke a binding while approval is pending. Neither should dispatch. Check that a separate approving device never receives a copy of the map. Verify removal clears the binding. On the requesting device, check Apple attribution and legal links. Confirm the map disappears on expiry, a new turn or revocation without issuing a fresh query. Test real system permissions and Apple service responses separately on authorized devices.

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) and
[development checklist](AGENTS.md). Include a synthetic regression case
with each change and update the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE). Keep the copyright and permission notice with copies.
