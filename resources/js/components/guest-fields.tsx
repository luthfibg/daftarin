import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export type GuestData = {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
    category: string | null;
    companions: number;
    notes: string | null;
};

const fields = [
    { name: 'name', label: 'Nama', type: 'text' },
    { name: 'phone', label: 'Telepon', type: 'tel' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'category', label: 'Kategori (mis. VIP)', type: 'text' },
    { name: 'companions', label: 'Jumlah pendamping', type: 'number' },
    { name: 'notes', label: 'Catatan', type: 'text' },
] as const;

export function GuestFields({
    guest,
    errors,
}: {
    guest?: GuestData;
    errors: Record<string, string>;
}) {
    return fields.map((field) => (
        <div key={field.name} className="grid gap-2">
            <Label htmlFor={field.name}>{field.label}</Label>
            <Input
                id={field.name}
                name={field.name}
                type={field.type}
                required={field.name === 'name' || field.name === 'companions'}
                min={field.type === 'number' ? 0 : undefined}
                max={field.type === 'number' ? 20 : undefined}
                defaultValue={
                    guest?.[field.name] ??
                    (field.name === 'companions' ? 0 : '')
                }
            />
            <InputError message={errors[field.name]} />
        </div>
    ));
}
