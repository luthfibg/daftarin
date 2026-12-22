import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import InquiryController from '@/actions/App/Http/Controllers/InquiryController';
import InputError from '@/components/input-error';
import { dashboard, login } from '@/routes';

const gradient = 'bg-gradient-to-r from-blue-500 to-teal-500';
const button = `inline-block rounded-full ${gradient} px-6 py-3 font-semibold text-white shadow-sm hover:opacity-90 disabled:opacity-50`;
const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200';

const features = [
    ['Kelola acara', 'Semua jadwal dan lokasi acara Anda di satu tempat.'],
    ['Daftar tamu rapi', 'Cari, kelompokkan, dan impor tamu dari file CSV.'],
    ['Akses per tim', 'Admin mengelola data, petugas cukup melihat.'],
    ['QR & check-in', 'Undangan QR dan buku tamu digital. Segera hadir.'],
];

const fields = [
    { name: 'name', label: 'Nama', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'phone', label: 'No. WhatsApp', type: 'tel', required: false },
    {
        name: 'company',
        label: 'Nama usaha / EO',
        type: 'text',
        required: false,
    },
];

export default function Welcome() {
    const { auth } = usePage().props;
    const [type, setType] = useState<'registration' | 'question'>(
        'registration',
    );

    return (
        <>
            <Head title="Buku tamu digital" />

            <div className="min-h-screen scroll-smooth bg-white text-slate-800">
                <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 p-4">
                    <img
                        src="/images/logo.png"
                        alt="Daftarin"
                        className="h-9"
                    />
                    <nav className="flex items-center gap-4 text-sm font-medium">
                        <a href="#fitur" className="hidden sm:inline">
                            Fitur
                        </a>
                        <a href="#kontak" className="hidden sm:inline">
                            Kontak
                        </a>
                        {auth.user ? (
                            <Link href={dashboard()}>Dasbor</Link>
                        ) : (
                            <>
                                <Link href={login()}>Masuk</Link>
                                <a
                                    href="#kontak"
                                    onClick={() => setType('registration')}
                                    className={`${button} !px-4 !py-2`}
                                >
                                    Daftar
                                </a>
                            </>
                        )}
                    </nav>
                </header>

                <section className="bg-gradient-to-b from-teal-50 to-white px-4 py-20 text-center">
                    <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
                        Buku tamu acara,{' '}
                        <span
                            className={`${gradient} bg-clip-text text-transparent`}
                        >
                            tanpa kertas
                        </span>
                    </h1>
                    <p className="mx-auto mt-6 max-w-xl text-lg text-slate-600">
                        Daftarin membantu WO dan EO menata acara dan daftar tamu
                        dengan rapi, dari persiapan sampai hari H.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <a
                            href="#kontak"
                            onClick={() => setType('registration')}
                            className={button}
                        >
                            Daftar sekarang
                        </a>
                        <a
                            href="#kontak"
                            onClick={() => setType('question')}
                            className="rounded-full border border-slate-300 px-6 py-3 font-semibold"
                        >
                            Tanya dulu
                        </a>
                    </div>
                </section>

                <section
                    id="fitur"
                    className="mx-auto grid max-w-6xl gap-4 px-4 py-16 sm:grid-cols-2 lg:grid-cols-4"
                >
                    {features.map(([title, text]) => (
                        <div
                            key={title}
                            className="rounded-2xl border border-slate-200 p-6"
                        >
                            <div
                                className={`mb-4 h-1.5 w-12 rounded-full ${gradient}`}
                            />
                            <h2 className="font-semibold text-slate-900">
                                {title}
                            </h2>
                            <p className="mt-2 text-sm text-slate-600">
                                {text}
                            </p>
                        </div>
                    ))}
                </section>

                <section id="kontak" className="mx-auto max-w-xl px-4 py-16">
                    <h2 className="text-center text-3xl font-bold text-slate-900">
                        {type === 'registration'
                            ? 'Daftar ke Daftarin'
                            : 'Tanya kami'}
                    </h2>
                    <p className="mt-2 text-center text-slate-600">
                        {type === 'registration'
                            ? 'Isi data berikut. Tim kami akan menghubungi Anda untuk membuatkan akun.'
                            : 'Kirim pertanyaan Anda, kami akan membalas lewat email atau WhatsApp.'}
                    </p>

                    <Form
                        {...InquiryController.store.form()}
                        options={{ preserveScroll: true }}
                        resetOnSuccess
                        className="mt-8 space-y-4"
                    >
                        {({ processing, errors, wasSuccessful }) => (
                            <>
                                <label className="block text-sm font-medium">
                                    Keperluan
                                    <select
                                        name="type"
                                        value={type}
                                        onChange={(e) =>
                                            setType(
                                                e.target.value as typeof type,
                                            )
                                        }
                                        className={inputClass}
                                    >
                                        <option value="registration">
                                            Daftar
                                        </option>
                                        <option value="question">
                                            Bertanya
                                        </option>
                                    </select>
                                </label>
                                {fields.map((field) => (
                                    <label
                                        key={field.name}
                                        className="block text-sm font-medium"
                                    >
                                        {field.label}
                                        <input
                                            name={field.name}
                                            type={field.type}
                                            required={
                                                field.required ||
                                                (field.name === 'company' &&
                                                    type === 'registration')
                                            }
                                            className={inputClass}
                                        />
                                        <InputError
                                            message={errors[field.name]}
                                        />
                                    </label>
                                ))}
                                <label className="block text-sm font-medium">
                                    Pesan
                                    <textarea
                                        name="message"
                                        rows={4}
                                        required
                                        className={inputClass}
                                    />
                                    <InputError message={errors.message} />
                                </label>
                                <input
                                    name="website"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    className="hidden"
                                />
                                <button
                                    disabled={processing}
                                    className={`${button} w-full`}
                                >
                                    Kirim
                                </button>
                                {wasSuccessful && (
                                    <p
                                        role="status"
                                        className="text-center font-medium text-teal-700"
                                    >
                                        Terkirim. Terima kasih, kami akan segera
                                        menghubungi Anda.
                                    </p>
                                )}
                            </>
                        )}
                    </Form>
                </section>

                <footer className="border-t border-slate-200 p-6 text-center text-sm text-slate-500">
                    Daftarin · Buku tamu digital
                </footer>
            </div>
        </>
    );
}
