---
"@krizaka/ui-builder-core": patch
---

Remove the empty `ComponentConfigExtensions` interface: SonarCloud reports its intersection as a bug (S4335) and it fails the quality gate of main.
