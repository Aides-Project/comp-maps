# Maps

Maps connects Aides to Apple Maps on a Mac you select. It requires Aides 0.8.1 or later and the Apple host capability v1 on both the client and server. Production installations use the signed Aides catalog.

## Use Maps

1. Enable Maps in an Area, select the Mac that will make requests and choose the actions to allow. Bind the Maps View to that source. Check the device shown above the map.
2. Enter a name and choose **Search places**, or enter a street address and choose **Find address**. Compare the addresses and markers before picking a result. An empty search leaves the choice to you.
3. Choose **Start** or **Destination**. Select a result, pan the map and choose **Use map center**, or type latitude and longitude and choose **Use coordinates**. You can do this with Location Services off.
4. With both points set, choose **Walking** or **Driving**, then **Preview route**. Check the distance and estimated travel time on the map. If a route is unavailable, check the points and mode before requesting another preview. The preview does not start live navigation.
5. To continue in Apple Maps, open the destination on the selected Mac. Choose **Clear map** to clear the current preview in Aides.

The View supports English and Simplified Chinese. In Chat, the assistant can request a search, address lookup or route preview. After approval, open the latest turn’s task details on the requesting device to see the temporary map. The assistant receives a receipt without the map data. To work with sensitive locations, use the View instead of putting addresses in a chat message.

## Access

The host checks the binding and requests approval for each operation. Searches send a place name or address to Apple Maps. Route previews send two distinct coordinates and a walking or driving preference. Search results and routes belong on the native map, with its Apple attribution and legal links intact.

Current location and opening a destination are separate, optional View actions. Enabling current location can prompt for system permission on the selected Mac. If denied, leave that action unchecked and use a manually chosen point. Opening Maps hands off one destination on the selected Mac. Check that Mac before repeating an uncertain handoff.

The component has no background jobs, location history, export, scripts or alternate provider. Keep results together with their Apple map, including its attribution and legal links. See [Apple Maps service terms, Attachment 6](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/). If the Mac goes offline or the grant changes, check the selected Mac and review access before trying again.

## Offline checks

Use Node.js 24.12 or later with the reviewed Aides components tools checkout. Set AIDES_COMPONENT_CLI to its absolute cli/index.mts path. Both workflows must use the same revision with map support.

~~~sh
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

## Isolated host checks

Set AIDES_DEBUG_SERVER and AIDES_DESKTOP to isolated debug executables. Run the following from the repository root with the same tools checkout.

~~~sh
node "$(dirname "$AIDES_COMPONENT_CLI")/isolated.mts" dist/maps-1.0.0.zip
for state in normal empty error denied; do
  node "$AIDES_COMPONENT_CLI" preview component views/maps.json "$state" test/fixtures/preview.json zh-Hans
done
~~~

Offline previews check the declaration and synthetic fixture. Use the bound native View with a test provider to verify map behavior. Check two same-name candidates, address lookup, no results, unavailable routes, out-of-range coordinates, denied location and an uncertain handoff. Decline a request and revoke a binding while approval is pending. Neither should dispatch. Check that a separate approving device never receives a copy of the map. Verify removal clears the binding. Test real system permissions and Apple service responses separately on authorized devices.
