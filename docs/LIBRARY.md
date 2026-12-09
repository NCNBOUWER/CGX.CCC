# Applied library layout

Use one record under `library/S<stage>/<function>/<variant>/<id>.ft5` per independently versioned entry. Choose its primary stage from CGX.AI. Reference other stages by baseline keys rather than copying their implementations. Additional function types or taxonomy changes require an atlas update; stages with no packages do not need empty function subfolders. Both browser views link to the same entry paths.

`library/atlas.ft5` locates the scoped stage indices and entries. Use `contribute/cyc.ft5` for the submission contract. CYC works are contributor-owned before admission; admitted entries use the same CCC layout with attribution. Generic missing capacities are proposed upstream, not onboarded as vendor copies. Actual UniSpace releases are referenced from their owning repository rather than republished here.

Reviewed references: the [pinned CGX.AI atlas](https://github.com/NCNBOUWER/CGX.AI/tree/7afed7668764f9bd09edf360a1b9999fb6e30a14d34c910c77a785d209d59a86/stages), the [earlier Create Your Collective scaffold](https://github.com/NCNBOUWER/Platform.CCC/blob/main/README.md), and the [UniSpace acceptance tracker](https://github.com/NCNBOUWER/UniSpace/issues/1). The CYC Five-Trit contract records the consulted legacy blob and distinguishes what was retained from what was not imported.

Offline verification with a trusted local CGX.AI checkout containing the pinned revision:

```sh
node tools/verify-library.mjs /path/to/CGX.AI
```
