# Prompt Info Design System

## Intent

Prompt Info should feel like a precise operating instrument with an editorial point of view. It keeps the dark default, the single red signal, monospace receipts, and the paper receipt motif, warmed and softened in the December 2026 pass described below. The renovation changes hierarchy, density, and explanatory power without turning the product into a generic analytics dashboard.

<design_plan>
Python RNG execution for the 67-character approval prompt:
`seed=67 -> hero=Cinematic Center, font=Satoshi`
`components=Feedback/Testimonial Carousel, Horizontal Accordions, Infinite Marquee`
`motion=Scrubbing Text Reveals, Card Stacking`

Applicability boundary: GPT Taste explicitly excludes routine product UI. The randomized result is therefore used as a composition stress test, not as permission to add a marketing carousel, autoplay marquee, Satoshi dependency, or GSAP dependency. The product design system takes priority. The centered opening becomes a compact two-line thesis above the workbench; horizontal accordions become user-controlled evidence disclosures; the comparison strip is static and scannable instead of infinitely moving; receipt and chart blocks use layered stacking without scroll hijacking. Existing Outfit, Nebula Sans, and Space Mono remain authoritative.

AIDA check: Navigation provides route and theme controls. Attention is a compact two-line product thesis. Interest is the live comparison workbench. Desire is the evidence-rich chart and receipt area. Action is copy/export plus direct links into the two scenario labs and the clean footer.

Hero math: the heading uses a full-width container capped at 80rem, with a text measure no narrower than 18 characters on mobile and a desktop `max-width` equivalent to `max-w-6xl`. Copy is limited to two lines at 1024 px and above, three lines at 375 px. There are no stamps, badge clusters, or raw vanity metrics in the hero.

Grid density: the desktop workbench is a 12-column grid with a 7-column scenario pane and a 5-column live receipt. `7 + 5 = 12`, so every row is filled. Comparison charts occupy 4 + 4 + 4 columns. `4 + 4 + 4 = 12`, so no corner is empty. At narrower widths, each cell spans all 12 columns. `grid-auto-flow: dense` is applied wherever multi-row cards are used.

Label and button check: labels describe actions or values, never sequence numbers. Button text uses white on the red primary fill or the high-contrast foreground on dark surfaces. Every icon-only control has an accessible name. Focus treatment is visible on every interactive element.
</design_plan>

## Visual grammar

### Color

The palette keeps the product's personality, a dark instrument with one red signal and a paper receipt, and tunes it with three pieces of color science.

1. **Warm neutrals instead of pure black and grey.** Pure `#0a0a0a` with `#eaeaea` text and saturated red produces halation (glow around bright text on black) and chromatic vibration at red edges. The canvas is now warm slate (`#1a1917`), and text is a warm off-white (`#f4f1ea`). Contrast stays above 15:1. A slight yellow-red bias in the neutrals reads as paper and lamplight rather than screen glare, so long sessions are calmer and the receipt looks like it belongs on the page.
2. **One signal hue, used sparingly.** Red draws attention fastest and implies cost and urgency, which fits a cost calculator. It is shifted a few degrees toward ember (`#cf3a26` dark fill, `#ff8069` dark text, `#b8311f` light) so it sits on warm neutrals without vibrating, and stays clearly distinct from AI Stats' copper. Red marks only the current selection, the cheapest option among those compared, and the central estimate. It never marks decoration or errors alone.
3. **Status hues people already read the same way.** Green means live data, amber means dated or cached data and cautions, and a softer coral means invalid input. Each one also carries a text label or icon, so colour-blind users and printouts lose nothing.

| Role | Token | Dark | Light | Contrast on page |
| --- | --- | --- | --- | --- |
| Page | `--surface-0` | `#1a1917` | `#faf9f5` | |
| Panel | `--surface-1` | `#201f1d` | `#ffffff` | |
| Raised | `--surface-2` | `#292825` | `#f0eee6` | |
| Primary text | `--ink-0` | `#f4f1ea` | `#141413` | 15.6 / 17.5 |
| Secondary text | `--ink-1` | `#cbc7bc` | `#3d3d3a` | 10.4 / 10.3 |
| Muted text | `--ink-2` | `#a29e94` | `#5e5d59` | 6.6 / 6.3 |
| Signal fill | `--signal` | `#cf3a26` | `#b8311f` | white on fill 4.9 / 6.0 |
| Signal text | `--signal-text` | `#ff8069` | `#b8311f` | 7.2 / 5.7 |
| Receipt paper | `--paper` | `#fbf8ef` | `#fbf8ef` | ink 15.7, muted 6.8 |

Dark stays the default. Light is ivory paper rather than cool grey, so the two themes feel like the same object under different light.

### Typography

- Display: Newsreader (OFL), self-hosted as a 23 KB Latin subset pinned to a 36pt optical size at weight 440 (`scripts/subset-serif.py`). It is used only for page and section headlines, the receipt brand, and a few large labels. A regular-weight serif reads as considered and editorial. The previous ultra-bold sans read as loud.
- Interface and body: Nebula Sans, sentence case, 1.5 to 1.65 line height.
- Data: JetBrains Mono for rates, tokens, totals, timestamps, and the receipt, with tabular numerals.
- The homepage headline sets the word *cost* in the italic serif and signal color. That is the one typographic flourish.

### Shape and depth

- Radii: 8px for controls, 12px for inner cards, 18px for panels, and fully round for segmented controls and chips.
- Depth comes from a hairline border plus a soft shadow. Offset red shadows are retired.
- No measurement grid behind the page. One warm radial glow at the top gives depth without competing with the inputs.
- The receipt is the signature object. It feeds out of a small printer slot whose light shows price freshness, prints once on load in stepped motion, and carries a range gauge and a cost-anatomy bar in thermal-print patterns, so the shares still read in grayscale and in print. Printing the page prints only the receipt.

## Page composition

### Navigation

The navigation remains compact and sticky. It includes the product mark, Workbench, Format Lab, Token Efficiency, About, and theme control. On mobile, it collapses into a keyboard-accessible menu with a visible close action and preserved current-page state.

### Opening and workbench

The opening copy and primary inputs share the first viewport. The headline states the job, not a slogan. The scenario pane supports prompt text, direct token entry, output plan, session turns, and recurrence through progressive disclosure.

The receipt pane updates without layout jumps. Its top line answers the immediate question with request, monthly, and annual cost. Model details, cache math, and provenance follow in decreasing order of importance.

### Model comparison

The selected-model rail supports two or three models. Each row has a native searchable selector or accessible combobox, exact rates, result totals, and remove action. The recommended row is identified with both text and a border treatment. Missing rates disable only the affected calculation and explain why.

### Charts

Charts are dependency-free semantic SVG or CSS layouts with adjacent data tables.

- Cost by model uses sorted horizontal bars, exact values, and consistent scale.
- Token composition uses a stacked horizontal bar with patterned or labeled segments and a legend.
- Session accumulation uses a step or line path with labeled turns and an accessible table of cumulative values.

Charts do not rely on hover. Focus and pointer interactions reveal the same detail. Values remain visible when printing or exporting.

### Evidence and methodology

Source, freshness, and fallback state sit beside the result they qualify. Long methodology uses native `details` disclosures, openable by keyboard. Static fallback is labeled before any recommendation text.

### Labs and footer

The labs appear as compact continuation actions using the current scenario. The footer contains product relationships, methodology, privacy, source links, and Hello.World attribution without a giant sales CTA.

## Interaction and motion

Motion must help users track recalculation, selection, or disclosure.

- Totals crossfade or count over 120 to 180 ms when a scenario changes.
- Chart bars and paths reveal once on first render, then update directly.
- Model rows use restrained transform and border transitions on selection.
- The receipt may stack visual layers through static offsets, but it never pins or hijacks scrolling.
- All animation stops under `prefers-reduced-motion: reduce`.

No autoplay marquee, video, carousel, scroll pinning, or GSAP dependency is introduced. Product response time and legibility take priority over cinematic motion.

## Responsive behavior

- At 1440 px and 1024 px, scenario and receipt share a 7:5 grid.
- Below 900 px, receipt follows the essential inputs and may use a sticky compact total bar.
- At 768 px, comparison rows stack their selector and totals without horizontal scrolling.
- At 375 px, controls are at least 44 px tall, numeric fields use appropriate `inputmode`, and charts switch to full-width bars with tables below.
- Long model names wrap or truncate with an accessible full label.

## Accessibility

- Meet WCAG AA contrast for text and controls.
- Preserve native labels and field descriptions.
- Announce calculation status and material result changes through a polite live region without reading every keystroke.
- Use `fieldset` and `legend` for related scenario controls.
- Keep focus order aligned with visual order.
- Never encode recommendation, stale state, or error state by color alone.
- Provide exact-value tables for every chart.
- Avoid motion that can trigger vestibular discomfort.

## Content rules

- State criteria: "Lowest monthly cost among selected models," not "Best model."
- State uncertainty: "Static fallback from 2026-08-30," not "Live pricing."
- Use plain units: per request, per session, per month, per year.
- Keep source names and retrieved timestamps visible.
- Do not use fake social proof, testimonials, logos, vanity counts, or numbered meta-labels.
- Do not use em dashes or emojis.

## Performance budget

- No new production dependency for charts or motion.
- No client request to third-party pricing or benchmark APIs.
- Lazy-load export-only code when export is invoked.
- Build search indexes with lazy state initialization or memoization.
- Avoid storing duplicate model catalogs in component state.
- Keep first-view layout stable while catalogs load.

## Visual acceptance

Rendered verification must cover 375 x 812, 768 x 1024, 1024 x 768, and 1440 x 900. At each size:

- the main job is obvious,
- the calculator is not buried,
- there is no horizontal overflow,
- all controls have visible focus and usable targets,
- loading, error, partial-data, and fallback messages fit their containers,
- exact chart values remain readable,
- the interface still looks recognizably like Prompt Info.
