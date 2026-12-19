import { Host, Picker } from '@expo/ui';

export default function BuildupControl({ value, max, onChange }: { value: number; max: number; onChange: (value: number) => void }) {
  return (
    <Host matchContents style={{ minHeight: 44 }}>
      <Picker selectedValue={value} onValueChange={onChange} appearance="menu">
        {Array.from({ length: max + 1 }, (_, index) => <Picker.Item key={index} label={`Step ${index + 1} of ${max + 1}`} value={index} />)}
      </Picker>
    </Host>
  );
}
