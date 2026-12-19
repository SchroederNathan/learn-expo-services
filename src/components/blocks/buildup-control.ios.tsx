import { Host } from '@expo/ui';
import { Stepper } from '@expo/ui/swift-ui';

export default function BuildupControl({ value, max, onChange }: { value: number; max: number; onChange: (value: number) => void }) {
  return (
    <Host matchContents style={{ minHeight: 44 }}>
      <Stepper label={`Step ${value + 1} of ${max + 1}`} value={value} min={0} max={max} step={1} onValueChange={onChange} />
    </Host>
  );
}
