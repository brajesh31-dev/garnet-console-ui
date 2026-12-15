# Release checks

Verify the exact main commit locally and through hosted Pages, browser, dependency, CodeQL, secret, and malware gates. Check the exact deployed revision and resolve any open issues or PRs. Dispatch the verified GitHub Release, validate the new tag and archives, then run authenticated GitHub Packages installs and separately compare the GitHub-backed CDN bytes with the tag. Public npm is owner-managed.


## Original release boundary

The existing v1.0.0 has four tarballs, source ZIP and a checksum manifest. Its original authenticated GitHub Packages verification and tag-backed delivery verification are separate from today's exact Pages source. Never move or republish the existing version to reflect a docs edit. Require exact workflow and native GitHub alerts before any separately authorized release. Public npm is owner-managed. See [Verification](docs/VERIFICATION.md).
