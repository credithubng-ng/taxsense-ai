# Jurisdiction and tax-law governance

TaxSense separates jurisdiction availability from tax-law publication.

## Adding a jurisdiction

1. Open **Administration → Jurisdictions**.
2. Add the jurisdiction code, name, currency, locale regions and IANA time zones.
3. Add official HTTPS sources belonging to the legislature, revenue authority or another authoritative public body.
4. Save as **Draft** while configuration is being checked.
5. Change it to **Active** when users may select it.

An active jurisdiction is available for automatic location matching, manual user selection, consultant applications and the consultant directory. Activation does not publish tax rules or enable a calculator.

## Monitoring official sources

Use **Check sources** to retrieve the configured official pages. TaxSense records a content hash and creates a review-required snapshot when the content changes. A source change never becomes user-facing tax guidance automatically.

## Publishing a tax-law version

1. Review the official source material outside the user-facing application.
2. Create a tax-law version with its title, tax period, effective dates and source URLs.
3. Record a concise approved summary covering the rates, thresholds, scope, exceptions and citations that the assistant may use.
4. Save it as **Draft** for checking.
5. Select **Publish approved version** only after an authorised reviewer has confirmed it.

Publishing a version supersedes the jurisdiction's previously published version. The AI receives only the published version for the jurisdiction selected by the user.

## Calculators

Calculator logic requires separately reviewed implementation and boundary tests. Adding a jurisdiction or publishing a law version does not generate a calculator. Until one exists, the application shows that calculators are not yet available for that jurisdiction instead of reusing another country's rules.

## User selection

The default mode is **Automatic location**. It uses device time zone first and browser locale second. Users may select any active jurisdiction manually; that choice is stored locally and overrides detection until they switch back to automatic mode.
