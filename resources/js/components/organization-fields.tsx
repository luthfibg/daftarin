import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export type OrganizationData = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    status: 'active' | 'suspended';
};

const fields = [
    { name: 'name', label: 'Nama organisasi', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email', required: false },
    { name: 'phone', label: 'Telepon', type: 'tel', required: false },
    { name: 'address', label: 'Alamat', type: 'text', required: false },
] as const;

export function OrganizationFields({
    organization,
    errors,
}: {
    organization?: OrganizationData;
    errors: Record<string, string>;
}) {
    return fields.map((field) => (
        <div key={field.name} className="grid gap-2">
            <Label htmlFor={field.name}>{field.label}</Label>
            <Input
                id={field.name}
                name={field.name}
                type={field.type}
                required={field.required}
                defaultValue={organization?.[field.name] ?? ''}
            />
            <InputError message={errors[field.name]} />
        </div>
    ));
}
