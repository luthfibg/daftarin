<?php

namespace App\Support;

use App\Http\Requests\Guests\GuestRequest;
use App\Models\Event;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class GuestCsv
{
    public const MAX_ROWS = 2000;

    private const COLUMNS = [
        'nama' => 'name',
        'telepon' => 'phone',
        'email' => 'email',
        'kategori' => 'category',
        'pendamping' => 'companions',
        'catatan' => 'notes',
    ];

    /**
     * @return array{
     *     valid: list<array<string, string|int|null>>,
     *     skipped: list<array{line: int, name: string, reason: string}>
     * }
     */
    public function parse(string $content, Event $event): array
    {
        // Excel versi Windows kadang menyimpan CSV sebagai Windows-1252.
        if (! mb_check_encoding($content, 'UTF-8')) {
            $content = (string) mb_convert_encoding($content, 'UTF-8', 'Windows-1252');
        }

        $content = (string) preg_replace('/^\xEF\xBB\xBF/', '', $content);
        $firstLine = strtok($content, "\r\n") ?: '';
        $delimiter = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';

        $stream = fopen('php://temp', 'r+');

        if ($stream === false) {
            $this->fail('File tidak bisa dibaca.');
        }

        fwrite($stream, $content);
        rewind($stream);

        $header = array_map(
            fn (?string $column) => self::COLUMNS[mb_strtolower(trim((string) $column))] ?? null,
            fgetcsv($stream, null, $delimiter, '"', '') ?: [],
        );

        if (! in_array('name', $header, true)) {
            $this->fail('Kolom "nama" tidak ditemukan di baris pertama.');
        }

        $seen = [];

        foreach ($event->guests()->get() as $guest) {
            $seen[$this->key($guest->name, $guest->phone, $guest->email)] = true;
        }

        $valid = [];
        $skipped = [];
        $line = 1;
        $total = 0;

        while (($cells = fgetcsv($stream, null, $delimiter, '"', '')) !== false) {
            $line++;

            if (trim(implode('', $cells)) === '') {
                continue;
            }

            if (++$total > self::MAX_ROWS) {
                $this->fail('Maksimal '.self::MAX_ROWS.' baris per file.');
            }

            $row = array_fill_keys(array_values(self::COLUMNS), null);

            foreach ($header as $index => $field) {
                if ($field !== null) {
                    $value = trim((string) ($cells[$index] ?? ''));
                    $row[$field] = $value === '' ? null : $value;
                }
            }

            $row['phone'] = $row['phone'] === null ? null : Phone::normalize($row['phone']);
            $row['companions'] ??= '0';

            $validator = Validator::make($row, GuestRequest::guestRules(), [], array_flip(self::COLUMNS));
            $name = (string) $row['name'];

            if ($validator->fails()) {
                $skipped[] = ['line' => $line, 'name' => $name, 'reason' => $validator->errors()->first()];

                continue;
            }

            $key = $this->key($name, $row['phone'], $row['email']);

            if (isset($seen[$key])) {
                $skipped[] = ['line' => $line, 'name' => $name, 'reason' => 'Duplikat'];

                continue;
            }

            $seen[$key] = true;
            $valid[] = $row;
        }

        fclose($stream);

        return ['valid' => $valid, 'skipped' => $skipped];
    }

    /** Duplikat: nama dan kontak sama. Keluarga boleh berbagi nomor. */
    private function key(string $name, ?string $phone, ?string $email): string
    {
        return mb_strtolower($name.'|'.($phone ?: $email));
    }

    private function fail(string $message): never
    {
        throw ValidationException::withMessages(['file' => $message]);
    }
}
