import { useId } from 'react';

import { Icon } from '../../components/Icon';
import { SectionTitle } from '../../components/CategoryTile';
import { setSchemePreference, useColorScheme, type SchemePreference } from '../../lib/colorScheme';

const OPTIONS: {
  value: SchemePreference;
  label: string;
  icon: 'themeSystem' | 'themeLight' | 'themeDark';
}[] = [
  { value: 'system', label: 'System', icon: 'themeSystem' },
  { value: 'light', label: 'Light', icon: 'themeLight' },
  { value: 'dark', label: 'Dark', icon: 'themeDark' },
];

/**
 * Settings → Appearance: Light, Dark or follow the device. Applies at once and is
 * remembered on this device only (it isn't a store setting, so there's no Save).
 */
export function AppearanceSettings() {
  const { preference, system } = useColorScheme();
  const name = useId();

  return (
    <div className="settings-form appearance">
      <fieldset>
        <legend>
          <SectionTitle icon="sectionAppearance" color="violet">
            Appearance
          </SectionTitle>
        </legend>
        <p className="hint">Applies right away and is remembered on this device.</p>
        <div className="segmented" role="radiogroup" aria-label="Theme">
          {OPTIONS.map((option) => (
            <label key={option.value} className="segment">
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={preference === option.value}
                onChange={() => setSchemePreference(option.value)}
              />
              <Icon name={option.icon} size={18} />
              {option.value === 'system'
                ? `System (${system === 'dark' ? 'dark' : 'light'} now)`
                : option.label}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
