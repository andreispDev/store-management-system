# @sms/icons

The [Solar](https://icon-sets.iconify.design/solar/) icons the apps use, copied at build time into `src/icons.generated.ts`. Only these icons ship and nothing is fetched at runtime, so they work offline.

## Use

- Web: `<Icon name="sell" />` from `apps/web/src/components/Icon.tsx`. Icons take the current text color; pass `label` only when the icon has no text next to it.
- Screens use app names (`sell`, `utang`, `favorite`), never Solar names, so an icon can be swapped in one place.

## Add or change an icon

1. Add or edit a line in `src/names.ts`, using a name from the Solar set (prefer `-linear`).
2. Run `pnpm --filter @sms/icons generate`.
3. `pnpm --filter @sms/icons test` checks the generated file is up to date and every name exists.

## License

Solar icon set by 480 Design, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The credit is kept in the generated file and here.
