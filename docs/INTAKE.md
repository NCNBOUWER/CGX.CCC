# Single-pass intake

1. Read and record findings in the private [CGX.AI source understanding workflow](https://github.com/NCNBOUWER/CGX.AI/blob/7afed7668764f9bd09edf360a1b9999fb6e30a14d34c910c77a785d209d59a86/tools/source-understanding.mjs). Keep originals, attachments, evidence ranges, source locations and remarks out of public Git. If referenced material hasn't been opened, don't count it as read.
2. Split mixed sources into individual findings. Use one private Five-Trit batch with `schema: cgx.ccc.finding-batch/1`, `reviewDigest` (the lowercase SHA-256 of the exact private review artifact), and `findings` (up to 256). Give each a stable lowercase SHA-256 `id` from your private evidence record, not from its title. Set `kind` to `foundation`, `applied-workflow`, `applied-package`, `existing-grex`, `knowledge`, `primary-object`, `existing-capacity`, or `unclear`. Use `content`, `rights`, and `projection` values of 1 for verified in scope, 0 for unresolved, -1 for verified not satisfied. Projection means the exact material proposed for the destination has been reviewed for that audience; it need not be public if the owner destination is private. No fact is inferred from a filename.
   Use `baselineRefs` entries with `stage` (`S0`–`S15`) and catalogue `key` after checking the [CGX.AI stage atlas](https://github.com/NCNBOUWER/CGX.AI/tree/7afed7668764f9bd09edf360a1b9999fb6e30a14d34c910c77a785d209d59a86/stages). The command-line route and workflow check each usable reference against the exact pinned stage index, without fetching. A wrong key or stage fails the batch rather than claiming reuse. This verifies existence, not equivalence. An `existing-capacity` finding requires a reference and does not propose a new capacity. For an applied workflow, link the existing CGX.AI components and map only its novel steps or bindings.
3. For a Grex, LOAD entry or primary object, supply a private `target`: `kind` (`owning-grex`, `owning-load`, or `owning-object`), a stable opaque `key`, exact lowercase SHA-256 `revision`, and `verified: true` only after independent owner/registry readback. Maintain that mapping in the private registry; the router does not query or authenticate it. An absent, unknown, or unverified target remains held.
4. Reuse the private routing receipt to stage reviewed changes. A foundation finding goes through the CGX.AI proposal and qualification queue; a CCC finding gets a package proposal with a release manifest and pinned dependencies; existing objects get a reviewed amendment or reference in their home. Compare with the current target before staging a patch. Don't publish the private receipt or copy private findings. A decision is not a commit, license, grant, or publication.

## Offline smoke test

Use Node 24 and Git with a trusted local CGX.AI checkout whose object database includes the pinned commit. Nothing is fetched or installed. Outputs must be new paths outside both repositories.

```sh
node tools/ccc.mjs /path/to/CGX.AI route examples/finding-batch.ft5 /tmp/ccc-route.ft5
node tools/ccc.mjs /path/to/CGX.AI listing examples/listing-candidate.ft5 /tmp/ccc-listing.ft5
```

The synthetic route produces one generic, two CCC, one verified Grex, one baseline reuse, and three held decisions. DO NOT use its fabricated IDs or target in real intake. Repeating a run to a new output path with the same inputs produces the same Five-Trit bytes.

## Shopfront admission

A `cgx.ccc.listing/1` candidate has `key`, `kind`, `packageDigest`, and three-state `rights`, `ownerApproval`, `independentReadback`, and `distributionVerified`. The check requires all four before a maintainer may review the listing. Before listing an actual package, verify its offered artifact, version, rights, owner, dependency pins, install or hosting requirements, and exact downloadable digest. An API listing separately needs a documented scope and verified public endpoint. Never ship credentials or deploy from intake. The shopfront does not list or launch candidates automatically.
