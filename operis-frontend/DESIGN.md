---
name: Operis Design System
colors:
  surface: '#fbf9f8'
  surface-dim: '#dbdad9'
  surface-bright: '#fbf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f3'
  surface-container: '#efeded'
  surface-container-high: '#e9e8e7'
  surface-container-highest: '#e4e2e2'
  on-surface: '#1b1c1c'
  on-surface-variant: '#40493d'
  inverse-surface: '#303031'
  inverse-on-surface: '#f2f0f0'
  outline: '#707a6c'
  outline-variant: '#bfcaba'
  surface-tint: '#1b6d24'
  primary: '#0d631b'
  on-primary: '#ffffff'
  primary-container: '#2e7d32'
  on-primary-container: '#cbffc2'
  inverse-primary: '#88d982'
  secondary: '#3e6a00'
  on-secondary: '#ffffff'
  secondary-container: '#b9f474'
  on-secondary-container: '#437000'
  tertiary: '#0054a7'
  on-tertiary: '#ffffff'
  tertiary-container: '#246dc8'
  on-tertiary-container: '#edf1ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#a3f69c'
  primary-fixed-dim: '#88d982'
  on-primary-fixed: '#002204'
  on-primary-fixed-variant: '#005312'
  secondary-fixed: '#b9f474'
  secondary-fixed-dim: '#9ed75b'
  on-secondary-fixed: '#0f2000'
  on-secondary-fixed-variant: '#2e4f00'
  tertiary-fixed: '#d6e3ff'
  tertiary-fixed-dim: '#a9c7ff'
  on-tertiary-fixed: '#001b3d'
  on-tertiary-fixed-variant: '#00468c'
  background: '#fbf9f8'
  on-background: '#1b1c1c'
  surface-variant: '#e4e2e2'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
  label-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
  sidebar-width: 260px
  topbar-height: 64px
---

## Brand & Style

The design system for this corporate occupational safety management platform is built on the pillars of **reliability, precision, and efficiency**. The visual identity adopts a **Corporate / Modern** aesthetic, prioritizing clarity and data density without sacrificing user comfort. 

The personality is authoritative yet approachable, designed to instill confidence in safety officers and administrators. By utilizing a structured layout and a disciplined color application, the UI minimizes cognitive load in high-stakes environments. The interface uses subtle depth and clear information hierarchies to ensure that critical safety data is never missed.

## Colors

The palette is strictly functional, leveraging color to denote hierarchy and status. 

- **Primary Green (#2E7D32):** Used for branding, primary actions, and "safe" status indicators. A darker variant is reserved for the navigation sidebar to provide structural contrast.
- **Secondary Lime (#8BC34A):** Used for secondary highlights, progress indicators, and accenting positive metrics.
- **Tertiary Blue (#1565C0):** Dedicated to informational alerts, links, and secondary data visualizations to differentiate from safety statuses.
- **Neutral Gray (#616161):** Provides the framework for typography and UI borders. 

The default mode is **Light**, with high-contrast surfaces to maintain legibility in various office and industrial lighting conditions.

## Typography

This design system uses a dual-font strategy. **Inter** is the structural engine for headlines, providing a neutral, highly-legible geometric frame for the interface. **Be Vietnam Pro** handles the body text and labels, offering a contemporary, warm tone that balances the corporate rigor of the system.

- **Headlines:** Use Inter for all titles and dashboard headers to emphasize stability.
- **Body & Labels:** Use Be Vietnam Pro for all reading text, form fields, and table data.
- **Hierarchy:** Strict vertical rhythm is maintained by using standardized line heights that align with the spacing grid.

## Layout & Spacing

The layout follows a **Fixed-Fluid Hybrid** model. The sidebar remains fixed at 260px, while the main content area utilizes a fluid 12-column grid to maximize data visibility on widescreen monitors.

- **Sidebar:** Anchored to the left, styled in deep forest green.
- **Topbar:** Anchored to the top, pure white background with a subtle bottom border.
- **Grid:** 24px gutters provide ample breathing room between complex data cards.
- **Margins:** 32px internal padding for desktop containers, reducing to 16px on mobile to preserve screen real estate.

## Elevation & Depth

Visual hierarchy is managed through **Tonal Layers** and **Ambient Shadows**.

1.  **Level 0 (Background):** Light gray (#F8F9FA) to separate the canvas from content.
2.  **Level 1 (Cards/Surfaces):** Pure white with a 1px neutral-light border and a soft, highly diffused shadow (0px 4px 12px rgba(0,0,0,0.05)).
3.  **Level 2 (Drawers/Modals):** These occupy the highest elevation, using a more pronounced shadow (0px 12px 32px rgba(0,0,0,0.12)) and a semi-transparent backdrop overlay to focus user attention on form entries.

## Shapes

The design system utilizes a **Rounded** (8px) shape language. This specific radius provides a professional yet modern appearance, softening the industrial nature of the platform's content.

- **Cards & Containers:** Fixed 8px radius.
- **Buttons & Inputs:** Fixed 8px radius to maintain consistency with container shapes.
- **Badges:** 4px radius or fully pill-shaped depending on the context of the data (e.g., status badges are 4px for a more technical look).

## Components

### Sidebar & Topbar
The Sidebar is the primary navigation hub, using a dark green tone with high-contrast white icons. The Topbar acts as a utility layer, containing search, notifications, and profile settings, defined by a clean white surface.

### Cards
Standard data containers feature 8px rounded corners and a soft shadow. Header sections within cards should have a subtle 1px bottom divider.

### Tables
Designed for high data density.
- **Hover State:** Rows change to a very light green tint (#F1F8E9) on hover.
- **Pagination:** Clean, centered footer navigation with secondary color accents for the active page.

### Badges & Status
Badges use semi-transparent backgrounds with highly saturated text:
- **High Risk:** Red tones (Utility).
- **Compliant:** Primary Green.
- **Pending/Action Required:** Tertiary Blue.

### Drawers (Forms)
Used for creating or editing records. Drawers slide from the right, covering 400px to 600px of the screen. They must include a sticky footer for primary "Save" and "Cancel" actions.

### Buttons
- **Primary:** Solid Primary Green with white text.
- **Secondary:** Outlined Primary Green with Be Vietnam Pro medium weight text.
- **Ghost:** Minimal padding, used for low-priority actions in tables.