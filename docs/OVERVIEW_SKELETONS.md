# Overview skeletons: Home, Fuel/Charging, Expenses

These placeholders use the live page containers, theme tokens and card shapes. Bars stand in for text and values; they never display invented amounts, vehicle names or record counts. Only the bars pulse. Card backgrounds and borders stay fixed, and reduced-motion settings stop the pulse.

| Page section | Skeleton structure | Live visual match |
| --- | --- | --- |
| Home heading | 20dp title bar, optional action bar | `SectionHeading`: 20dp ink text, 27dp line, 56dp action area |
| Home vehicle | Three text bars and a right square artwork area | `VehicleHeader hero`: green gradient, 28dp radius, 12dp inset, artwork at 30% width capped at 120dp |
| Latest readings | Two value/date rows in a bordered surface | Reading card: surface background, line border, 20dp radius, 14dp horizontal/10dp vertical row padding |
| Make an entry | Four responsive tiles in two columns | `ActionTile`: surface background, line border, 22dp radius, 106dp minimum height, 44dp icon area |
| Fuel/Charging and Expenses vehicle | Three text bars and a right square artwork area | `VehicleHeader`: surface background, line border, 20dp radius, 12dp inset |
| Records heading and timestamp | 20dp title and small timestamp bars | `SectionHeading` and `LastUpdated` typography positions |
| Add entry | Centered bar on a green gradient button | `GradientButton`: 56dp minimum height, 18dp radius, white text |
| Owner summary | Label, amount and subtitle bars | `RecordSummary`: 24dp radius, 18dp inset; blue gradient for Fuel/Charging and amber for Expenses |
| Search and period chips | 56dp surface search field and 56dp chips | `SearchField`: 17dp radius; `FilterChips`: 14dp radius, line border |

The surrounding `Screen` keeps its real header, background and spacing: 20dp content padding on Home, 16dp on Fuel/Charging and Expenses. The Home hero, add button and record summaries use their existing gradient colors. Other placeholder cards use a restrained page tint, with matching borders and bars: mint for Home, blue for Fuel, teal for Charging, and amber for Expenses. Each tint has a dark-theme variant. If the vehicle role is already known, Pilot vehicle skeleton cards use the same blue treatment as the real Pilot cards. Light and dark themes follow `useTheme()`.

## When they appear

- Home uses the full overview skeleton while initial vehicle, access, permitted reading and quick-action permission data is pending. Once those requests settle, the page shows real content or the existing error/empty state. Later summary and activity requests retain their local placeholders.
- Fuel/Charging and Expenses use their respective overview skeleton while the initial vehicle, permissions or permitted record history is pending. The real vehicle header can appear immediately if its data is already ready; the skeleton then omits the duplicate vehicle card.
- A user without history permission sees the existing access message rather than a history skeleton that never resolves. Refreshes with cached data keep the current content visible.
