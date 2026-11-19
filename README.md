# Angular-architect-library
Creating own libraries for Angular with Nx

> Versions used in this material: **Angular 17.3, Nx 19.0.4, Node.js 18/20**.

## What is a monorepo?
- [monorepo.tools](https://monorepo.tools/)
- [monorepo explanation](https://monorepo.tools/#what-is-a-monorepo)
- [monorepo magyarul](https://thecodingadventure.com/miert-monorepo/)

## Create a monorepo
- Pin the Nx version, otherwise `@latest` installs a newer Angular than this material uses:
- `npx create-nx-workspace@19.0.4 library-app --preset angular-monorepo`

## Create a new Library
- [Library generator](https://nx.dev/nx-api/angular/generators/library)
- [Library schema](https://github.com/nrwl/nx/blob/master/packages/angular/src/generators/library/schema.json)
- Important switches:
  - --name: name of the library
  - --directory: directory of the library
  - --prefix: selector prefix of the components (`ngc` → `<ngc-rating>`)
  - --style: style of the library
  - --skipTsConfig: skip tsconfig
  - --skipFormat: skip prettier
  - --unitTestRunner: unit test runner
  - --linter: linter
  - --buildable: the library can be built on its own (incremental build); it gets a `build` target
  - --publishable: buildable + prepared for npm publishing (`package.json`, `ng-package.json`); requires `--importPath`
  - --importPath: the import path **and** the npm package name
- Without `--buildable`/`--publishable` the library is only source code, which is compiled together with the app.
- Generate your library:
- `npx nx g @nx/angular:library ngc-form-controls --prefix=ngc --publishable --buildable --import-path=ngc-form-controls`

> Use the same name for the import path and for the `name` field in the library's `package.json`.
> Then the import is the same in development (from source) and in production (from npm).

## How does the app find the library? (tsconfig paths)
- The generator registers the import path in `tsconfig.base.json`:
```json
"paths": {
  "ngc-form-controls": ["ngc-form-controls/src/index.ts"]
}
```
- In the monorepo, `import { ... } from 'ngc-form-controls'` resolves to the **source code** of the library,
  so the app needs no build or publish step during development and changes appear immediately.
- Outside the monorepo, the same import resolves from `node_modules` (the published npm package).

## Adding dependencies to the Library
- Install Bootstrap and Font-awesome packages into the workspace: `npm i -D bootstrap font-awesome`
- Add the packages to the library's `ngc-form-controls/package.json` as **peerDependencies**:
```json
"peerDependencies": {
  "@angular/common": "^17.3.0",
  "@angular/core": "^17.3.0",
  "@angular/forms": "^17.3.0",
  "bootstrap": "^5.3.3",
  "font-awesome": "^4.7.0"
},
```
- Why peer and not dependency?
  - `dependencies`: installed together with the library and bundled with it. Use it only for small helpers (e.g. `tslib`).
  - `peerDependencies`: the host application must provide it. Angular, RxJS and CSS frameworks must exist only **once** in an app, so they are always peers.
  - `devDependencies` (workspace root): only needed to develop and test the library.
- Every Angular package the library imports must be a peer (`@angular/forms` too, because of `ControlValueAccessor`).

## Styles in a library
- **Do not** `@import` Bootstrap in a component's CSS: every component would embed its own full copy.
- The host app loads the global CSS. In the monorepo, in `apps/library-app/project.json`:
```json
"styles": [
  "node_modules/bootstrap/dist/css/bootstrap.min.css",
  "node_modules/font-awesome/css/font-awesome.min.css",
  "apps/library-app/src/styles.css"
]
```
- The component's own styles stay encapsulated. Make them themeable with CSS variables
  (e.g. `--ngc-rating-color` in the rating component).

## Run the project
- `npx nx run library-app:serve`
- Save it into the start script in the package.json file!

## Use the library in the app in development
- Import the component from the path:
```typescript
import { NgcFormControlsComponent } from 'ngc-form-controls';
// ...
imports: [
  // ...
  NgcFormControlsComponent,
],
```
- Place the component in the template:
```html
<ngc-form-controls />
```

## Developing a new form control component
- Generate the component into the library (no `cd` needed):
- `npx nx g @nx/angular:component rating --directory=ngc-form-controls/src/lib/rating --export`
- **Export it from the public API** (`--export` does it, otherwise add it by hand). Only what is exported from `ngc-form-controls/src/index.ts` can be imported by the app:
```typescript
export * from './lib/ngc-form-controls/ngc-form-controls.component';
export * from './lib/rating/rating.component';
export * from './lib/country-selector/country-selector.component';
```
- Import the new component into the app component and display it.

## Custom form controls: ControlValueAccessor
A component can be used with `formControlName` / `ngModel` if it implements `ControlValueAccessor` (CVA).
The CVA is the bridge between the Angular forms API and the component:

| Direction | Method | When it is called |
|-----------|--------|-------------------|
| form → component | `writeValue(value)` | `setValue()`, `patchValue()`, `reset()`, initial value |
| component → form | `registerOnChange(fn)` | Angular gives us `fn`; we call it when the user changes the value |
| component → form | `registerOnTouched(fn)` | we call it when the user leaves the control (blur), it sets `touched` |
| form → component | `setDisabledState(isDisabled)` | `control.disable()` / `enable()` |

Register the component as a value accessor:
```typescript
providers: [
  {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => RatingComponent), // the class is referenced before it is defined
    multi: true, // several value accessors can exist; this adds ours to the list
  },
],
```
Initialise the callbacks with a no-op, so the component also works **without** a form:
```typescript
private onChange: (value: number) => void = () => {};
private onTouched: () => void = () => {};
```
- Full examples: `rating` and `country-selector` components, with unit tests.

## BUILD the Library
- Publish assets into the package, in the ng-package.json file:
```json
{
  "assets": [
    {
      "input": "src/assets",
      "glob": "**/*",
      "output": "assets"
    }
  ]
}
```

- ONLY FOR DEVELOPMENT, put the following settings into the app's project.json, so that the app serves the library's assets:
```json
"assets": [
  "apps/library-app/src/favicon.ico",
  "apps/library-app/src/assets",
  {
    "glob": "**/*",
    "input": "ngc-form-controls/src/assets",
    "output": "assets"
  }
],
```

- `npx nx build ngc-form-controls` (the default configuration is `production`; the old `--prod` switch no longer exists)
- Output: `dist/ngc-form-controls`
- The library is also built before the app (`dependsOn: ["^build"]` in `nx.json`):
- `npx nx build library-app`
- Note: the app is still compiled from the library's **source** (tsconfig paths), not from `dist`. The library build checks that the package can be built and published.
- Show the dependencies of the projects: `npx nx graph`

## PUBLISH the Library
- [Article](https://itnext.io/leverage-nx-to-publish-your-angular-library-on-npm-15a9e77b6602)
- Raise the version first (the same version cannot be published twice):
- `cd ngc-form-controls && npm version patch && cd ..`
- `npx nx build ngc-form-controls`
- Try the package locally before publishing: `cd dist/ngc-form-controls && npm pack` → creates a `.tgz`, which can be installed into another app with `npm i ../path/ngc-form-controls-0.0.3.tgz`
- `npm login` (once)
- `npm publish --access=public` (from `dist/ngc-form-controls`)
- Company packages usually go to a private registry (Nexus, Artifactory, Azure Artifacts, GitHub Packages, Verdaccio): `npm publish --registry=<url>`

## Using the Library in production
- Create a new Angular application
- `npm i ngc-form-controls bootstrap`
- Copy the library's assets and load the global styles in `angular.json`:
```json
"assets": [
  {
    "glob": "**/*",
    "input": "node_modules/ngc-form-controls/assets",
    "output": "assets"
  },
  "src/favicon.ico",
  "src/assets"
],
"styles": [
  "node_modules/bootstrap/dist/css/bootstrap.min.css",
  "src/styles.css"
]
```
- Import the desired component and `ReactiveFormsModule`:
```typescript
import { ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { CountrySelectorComponent } from 'ngc-form-controls';

@Component({
  // ...
  imports: [ReactiveFormsModule, CountrySelectorComponent],
})
export class UserEditorComponent {
  userForm = new FormGroup({
    country: new FormControl('HU'),
  });
}
```
- Include it into the template:
```html
<form [formGroup]="userForm">
  <div class="form-group">
    <span class="label">Country</span>
    <ngc-country-selector formControlName="country"></ngc-country-selector>
  </div>
</form>
```
- [Sample application](./library-test/)

## Testing
- Unit testing of the library:
- `npx nx test ngc-form-controls`
- Unit testing of the app:
- `npx nx test library-app`
- E2E testing of the app (Playwright, the first run needs `npx playwright install`):
- `npx nx e2e library-app-e2e`
- Run only what is affected by the changes: `npx nx affected -t test`
