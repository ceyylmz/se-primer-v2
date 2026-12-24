---
name: Incident Control
colors:
  surface: '#0d1320'
  surface-dim: '#0d1320'
  surface-bright: '#333948'
  surface-container-lowest: '#080e1b'
  surface-container-low: '#161b29'
  surface-container: '#1a1f2d'
  surface-container-high: '#242a38'
  surface-container-highest: '#2f3543'
  on-surface: '#dde2f5'
  on-surface-variant: '#e0c0b1'
  inverse-surface: '#dde2f5'
  inverse-on-surface: '#2a303f'
  outline: '#a78b7d'
  outline-variant: '#584237'
  surface-tint: '#ffb690'
  primary: '#ffb690'
  on-primary: '#552100'
  primary-container: '#f97316'
  on-primary-container: '#582200'
  inverse-primary: '#9d4300'
  secondary: '#b8c8e0'
  on-secondary: '#223144'
  secondary-container: '#38485c'
  on-secondary-container: '#a6b6ce'
  tertiary: '#4edea3'
  on-tertiary: '#003824'
  tertiary-container: '#00b07a'
  on-tertiary-container: '#003b26'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdbca'
  primary-fixed-dim: '#ffb690'
  on-primary-fixed: '#341100'
  on-primary-fixed-variant: '#783200'
  secondary-fixed: '#d3e4fd'
  secondary-fixed-dim: '#b8c8e0'
  on-secondary-fixed: '#0c1c2e'
  on-secondary-fixed-variant: '#38485c'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#0d1320'
  on-background: '#dde2f5'
  surface-variant: '#2f3543'
typography:
  display:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '600'
    lineHeight: 48px
    letterSpacing: -0.02em
  display-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 30px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  code-inline:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  code-block:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 22px
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.06em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system establishes an immersive, mission-critical workspace tailored for software engineering simulation. It channels the focus, sobriety, and precision of a live site reliability engineering (SRE) incident operations center combined with the clarity of a high-end technical textbook. 

The atmosphere rejects hyperactive gamification, novelty neon effects, and superficial badge systems in favor of quiet competence, intellectual gravity, and absolute operational clarity. Visual density is balanced: information is presented deliberately, allowing users under simulated pressure to assess system state, read architectural post-mortems, and execute interventions with clarity.

The aesthetic fuses modern technical minimalism with refined editorial structure. Structural integrity is maintained via restrained borders, deep oceanic midnight tones, and warm organic typographic contrast.

## Colors

The palette is tuned specifically for deep focus, long-form technical diagnosis, and strict WCAG AA contrast compliance across all luminance levels.

### Surface Architecture
- **Base Canvas (`#0B111E`):** Deep oceanic navy providing the deepest backdrop tier.
- **Surface Elevation 1 (`#111A2E`):** Sectional surfaces, structural panes, and cards.
- **Surface Elevation 2 (`#17233D`):** Elevated modals, dropdown panels, active terminal panes, and interactive hover states.
- **Border Structural Line (`#22314E`):** Low-contrast structural dividers defining layout zones without visual distraction.

### Typography & Content
- **Text Primary (`#F4EFEA`):** High-readability warm cream. Achieves >12:1 contrast against surface layers, reducing retinal strain compared to harsh `#FFFFFF`.
- **Text Muted / Reading (`#E2DDD7`):** Secondary cream for dense editorial narrative, code explanations, and documentation.
- **Text Secondary (`#8E9EB5`):** Blue-slate tone for metadata, labels, diagnostic indices, and timestamps.
- **Text Tertiary / Disabled (`#62758F`):** De-emphasized status tracks and disabled indicators.

### Signals & Action Accents
- **Primary CTA (`#F97316`) / Active Pressed (`#EA580C`):** High-alert warm orange reserved solely for operational interventions, tactical decisions, and state commitments.
- **Safe / Nominal State (`#10B981`) / Safe Dark (`#059669`):** Grounded emerald denoting stable services, passing telemetry, and verified architectural invariants.
- **Critical / Anomaly State (`#F43F5E`) / Risk Dark (`#E11D48`):** Piercing coral-red identifying circuit breaks, failing health checks, cascading outages, and latency breaches.

## Typography

The typographic hierarchy balances textbook editorial cadence with engineering instrumentation:
- **Inter** provides high optical legibility across all UI layers, narrative textbook sections, and simulation scenarios. Proportional numbers and tabular numerals (`tnum`) should be enabled for operational figures and data feeds.
- **JetBrains Mono** serves as the auxiliary label and diagnostic voice. It is applied to operational metrics, system callouts, status badges, timestamps, and architectural code references to preserve systematic rigor.

Letter spacing is tightened slightly across large headings to convey discipline, while code and metadata labels are generously tracked for instant scanning in high-density telemetry views.

## Layout & Spacing

The layout is built upon an intentional multi-pane work console model. 

### Grid & Structure
- **Desktop (1024px+):** Asymmetric split-view layouts (e.g., 40% incident scenario narrative, 60% system telemetry/terminal sandbox) relying on a 12-column grid with `1.5rem` gutters.
- **Tablet (768px - 1023px):** Stacked or collapsible dual-pane view with `1.5rem` gutters and margins.
- **Mobile (<768px):** Single-column stacked stream with segmented panel tabs at the top header to toggle between Scenario, Architecture Graph, and Incident Console. Persistent bottom tab bars are strictly prohibited to preserve vertical screen real estate for diagnostic logs and documentation.

Touch surfaces demand a minimum clickable boundary of 44x44px, ensuring that incident response controls can be engaged quickly and accurately on mobile viewports.

## Elevation & Depth

This system avoids expressive blur filters and floating drop shadows in favor of architectural, tonal layering and structural borders:

1. **Layer 0 (Canvas Base - `#0B111E`):** Root viewport background for global layout wrappers.
2. **Layer 1 (Panels & Shells - `#111A2E`):** Encased within a 1px border of `#22314E`. Used for log feeds, code inspection containers, and documentation modules.
3. **Layer 2 (Overlays & Inspectors - `#17233D`):** Applied to diagnostic popovers, flyout drawers, and telemetry tooltips. Outlined with a 1px border of `#22314E` and grounded by a dark, directional occlusion shadow (`0 8px 24px -4px rgba(0, 0, 0, 0.45)`).
4. **State Accent Boundaries:** When a panel enters an alert or critical state, the 1px bounding border shifts from neutral `#22314E` to `#F43F5E` (risk) or `#10B981` (safe), creating a sharp perimeter without shifting layout dimensions.

## Shapes

The design system enforces a restrained corner treatment (`roundedness: 1`, base `0.25rem` / 4px). This soft-rectilinear geometry reflects technical instrumentation, hardware monitoring gear, and dense documentation binders.

- **Base Components (Inputs, Buttons, Badges, Tabs):** `0.25rem` (4px).
- **Surface Containers (Panels, Terminal Panes, Code Blocks):** `0.5rem` (8px).
- **Overlays (Modals, Slide-over Drawers):** `0.75rem` (12px).
- **Circular Elements:** Fully rounded (50%) geometry is restricted exclusively to user avatars and pulsating service-health state dots.

## Components

### Buttons & Interactive Controls
- **Primary Operational Action:** Background `#F97316`, text `#0B111E` (semi-bold), 0.25rem border-radius. Active state deepens to `#EA580C`. Minimum height is 44px with horizontal padding of `1.25rem`.
- **Secondary / Command Action:** Background `#111A2E`, 1px border `#22314E`, text `#F4EFEA`. Hover transitions background to `#17233D` with text `#F97316`.
- **Destructive / Rollback Action:** Background transparent, 1px border `#F43F5E`, text `#F43F5E`. Hover fills with `rgba(244, 63, 94, 0.1)`.

### System Chips & Telemetry Tags
- Rendered in `JetBrains Mono` at `label-sm` sizing, uppercase with slight letter spacing.
- **Safe Tier:** Background `rgba(16, 185, 129, 0.12)`, border `1px solid #10B981`, text `#10B981`.
- **Degraded / Warning Tier:** Background `rgba(249, 115, 22, 0.12)`, border `1px solid #F97316`, text `#F97316`.
- **Critical Failure Tier:** Background `rgba(244, 63, 94, 0.12)`, border `1px solid #F43F5E`, text `#F43F5E`.
- **Telemetry Metadata:** Background `#17233D`, border `1px solid #22314E`, text `#8E9EB5`.

### Diagnostic Lists & Incident Timeline
- Compact, high-density line items encased in `#111A2E`.
- Dividers use 1px `#22314E`.
- Each row contains a leading mono timestamp (`#8E9EB5`), an operational status icon/tag, and primary action logging in `#F4EFEA`. Rows feature a 44px minimum target height with a hover transition to `#17233D`.

### Checkboxes & System Toggles
- Custom rectilinear checkboxes (4px roundedness).
- Unchecked: 1px border `#22314E` on `#111A2E`.
- Checked: Background `#F97316`, border `#F97316` with a `#0B111E` glyph. 
- Touch boundary extends to a 44x44px hit-box.

### Terminal & Log Stream Containers
- Background `#080D18` with a 1px border of `#22314E`.
- Uses `code-block` typography with selectable log entries.
- Sticky sub-header showing trace latency, region IDs, and buffer status.

### Form Inputs & Query Fields
- Background `#0B111E`, 1px border `#22314E`, text `#F4EFEA`, font `JetBrains Mono` (13px).
- Placeholder text in `#62758F`.
- Focus state features a crisp 1px `#F97316` perimeter with no halo glow.