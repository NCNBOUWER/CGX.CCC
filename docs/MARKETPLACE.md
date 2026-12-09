# One library, multiple ways to find an item

Read the [Five-Trit marketplace contract](../contracts/marketplace.ft5). Browse by contributor, category, S stage or function; lookups return the same applied record. CYC is the contribution lane, not an identity provider. The included profile represents only the repository maintainers as a project. Do not infer user identity, permissions, authority or wallet ownership from a folder or listing.

Chain and asset blanks adapt [CAIP-2](https://standards.chainagnostic.org/CAIPs/caip-2) and [CAIP-19](https://standards.chainagnostic.org/CAIPs/caip-19) as identifier formats. An [IPFS CID](https://docs.ipfs.tech/concepts/content-addressing/) can identify content, not certify that it is available or licensed. [Seaport](https://docs.opensea.io/docs/seaport) illustrates why a settlement order is separate from the catalogue. CCC does not incorporate a contract, wallet, indexer, blockchain backend, token, payment flow or trading endpoint. Chain blanks are not verified networks or assets.

## Run the first tailored workflow

With a trusted local CGX.AI checkout containing the pinned baseline, use the bundled, synthetic intake fixture. For a real run, supply the private Five-Trit batch built from one completed source review. The output is private and not a Git patch.

```sh
node tools/run-workflow.mjs /path/to/CGX.AI run examples/finding-batch.ft5 /tmp/ccc-receipt.ft5
node tools/run-workflow.mjs /path/to/CGX.AI replay examples/finding-batch.ft5 /tmp/ccc-receipt.ft5
```

The workflow validates the review batch, applies the existing CCC routing logic, and binds the exact program, policy and input in the receipt. It does not review a document, accept a candidate, make a commit or submit a transaction.
