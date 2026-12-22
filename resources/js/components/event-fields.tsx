import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export type EventData = {
    id: number;
    name: string;
    venue: string;
    starts_at: string;
    ends_at: string | null;
    description: string | null;
};

const fields = [
    { name: 'name', label: 'Nama acara', type: 'text', required: true },
    { name: 'venue', label: 'Lokasi', type: 'text', required: true },
    {
        name: 'starts_at',
        label: 'Mulai (waktu setempat)',
        type: 'datetime-local',
        required: true,
    },
    {
        name: 'ends_at',
        label: 'Selesai (opsional)',
        type: 'datetime-local',
        required: false,
    },
] as const;

export function EventFields({
    event,
    errors,
}: {
    event?: EventData;
    errors: Record<string, string>;
}) {
    return (
        <>
            {fields.map((field) => (
                <div key={field.name} className="grid gap-2">
                    <Label htmlFor={field.name}>{field.label}</Label>
                    <Input
                        id={field.name}
                        name={field.name}
                        type={field.type}
                        required={field.required}
                        defaultValue={event?.[field.name] ?? ''}
                    />
                    <InputError message={errors[field.name]} />
                </div>
            ))}
            <div className="grid gap-2">
                <Label htmlFor="description">Keterangan (opsional)</Label>
                <textarea
                    id="description"
                    name="description"
                    rows={4}
                    defaultValue={event?.description ?? ''}
                    className="rounded-md border bg-background px-3 py-2 text-sm"
                />
                <InputError message={errors.description} />
            </div>
        </>
    );
}
