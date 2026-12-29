import type { CSSProperties } from 'react';

// Warna utama cukup gelap agar teks putih di atasnya tetap terbaca.
// Daftar kunci harus sama dengan WeddingRequest::THEMES.
export const themes = {
    marun: ['Merah Marun', '#9f1239', '#fff1f2', '#ffe4e6'],
    sage: ['Sage Green', '#4d6b50', '#f1f5ee', '#dbe5d5'],
    navy: ['Navy & Emas', '#1e2a4a', '#f6f1e4', '#d9c58c'],
    dusty: ['Dusty Pink', '#9d4b63', '#fdf0f3', '#f5d9e0'],
    terracotta: ['Terracotta', '#a1472a', '#fbf1ea', '#f1dccd'],
    lavender: ['Lavender', '#66529a', '#f4f1fb', '#e3dcf3'],
    emerald: ['Emerald', '#0f5f4a', '#ecf7f2', '#cfe9de'],
    mocha: ['Mocha', '#6f4e37', '#f7f1ea', '#e9ddcf'],
} as const;

export type ThemeKey = keyof typeof themes;

export function themeStyle(key: string): CSSProperties {
    const [, accent, soft, line] = themes[key as ThemeKey] ?? themes.marun;

    return {
        '--accent': accent,
        '--soft': soft,
        '--line': line,
    } as CSSProperties;
}
