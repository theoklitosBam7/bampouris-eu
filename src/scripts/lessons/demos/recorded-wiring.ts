import { getDemo, onAction } from "@/scripts/lessons/demos/helpers";

// The text that a demo shows for each of its actions.
type Recordings = Record<string, string>;

const createRecordedDemo =
  (kind: string, recordings: Recordings) => (root: HTMLElement) => {
    const found = getDemo(root, kind);

    if (!found) {
      return;
    }

    onAction(found.demo, (action) => {
      found.output.textContent = recordings[action];
    });
  };

export const initializeInjectionFormsDemo = createRecordedDemo(
  "injection-forms",
  {
    "constructor-forgotten": `$ tsc --noEmit
✗ error TS2554: Expected 1 arguments, but got 0.
  new ConstructorCart()
$ node cart.js
  Not run. The build failed first.`,
    "constructor-provided": `$ tsc --noEmit
✓ no errors
$ node cart.js
✓ total: 998`,
    "setter-forgotten": `$ tsc --noEmit
✓ no errors
$ node cart.js
✗ TypeError: Cannot read properties of undefined (reading 'price')`,
    "setter-provided": `$ tsc --noEmit
✓ no errors
$ node cart.js
✓ total: 998`,
  },
);

export const initializeCompositionRootDemo = createRecordedDemo(
  "composition-root",
  {
    rooted: `main.ts  createApp()
  new HttpPriceApi()
  new CheckoutService(api)
  new CheckoutWidget(checkout)
  new WishlistWidget(api)

✓ HttpPriceApi is constructed once, in one file.
✓ A widget test can pass in a fake.
✓ To add a cached client, edit createApp().`,
    scattered: `main.ts
  new CheckoutWidget()
    new CheckoutService()
      new HttpPriceApi()
  new WishlistWidget()
    new HttpPriceApi()

✗ HttpPriceApi is constructed twice, in two files.
✗ A widget test brings the real client with it.
✗ To add a cached client, edit both widgets.`,
  },
);

export const initializeReactWiringDemo = createRecordedDemo("react-wiring", {
  context: `main.tsx        provides it
  Page          no prop
    Sidebar     no prop
      PriceTag  useContext()

✓ Page and Sidebar do not mention checkout.
✗ The props of PriceTag no longer show its dependency.
  main.tsx still selects the value.`,
  drilling: `main.tsx        passes it
  Page          only passes it
    Sidebar     only passes it
      PriceTag  uses it

✓ Every signature shows the data flow.
✗ Page and Sidebar carry a prop that they do not use.`,
});

export const initializeProviderScopesDemo = createRecordedDemo(
  "provider-scopes",
  {
    "http-players": `ANGULAR  in Bonuses
inject(HttpClient)
  ElementInjector
    Bonuses   no
    app-root  no
  EnvironmentInjector
    players   no
    root      found ✓

REACT  in Bonuses
useShared()
  PlayersContext  skipped
  SharedContext   found ✓

Application scope: every feature gets the same instance.`,
    "player-admins": `ANGULAR  in Admins
inject(PlayerService)
  ElementInjector
    Admins    no
    app-root  no
  EnvironmentInjector
    root      no
  NullInjector
✗ NG0201: No provider found for \`PlayerService\`.

REACT  in Admins
useContext(PlayersContext)
  no provider above
  returns the default: null

REACT  in Admins
usePlayers()
✗ Error: usePlayers: no provider found. Render this component inside PlayersFeature.`,
    "player-players": `ANGULAR  in Bonuses
inject(PlayerService)
  ElementInjector
    Bonuses   no
    app-root  no
  EnvironmentInjector
    players   found ✓

REACT  in Bonuses
usePlayers()
  PlayersContext  found ✓

Feature scope: only components under /players get it.`,
  },
);
