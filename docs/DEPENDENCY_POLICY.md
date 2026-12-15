# Dependency and workflow policy

Garnet Console depends only on native browser APIs at runtime. Node and Chromium tooling are separate. Keep modules independently importable and do not add an astronomy dataset or network service without discussing provenance and scope.

Review Dependabot and native alerts, verify exact CodeQL and the redacted secret plus official-signature malware workflow, and retain the checks that cover each staged component. Keep workflow permissions minimal and previously released art and archives immutable. Report a concrete unverified path rather than dismissing findings. See [Security](../SECURITY.md) and [Release](../RELEASE.md).
