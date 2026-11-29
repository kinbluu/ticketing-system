import { Form, Head } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title={status ? 'Periksa email kantor' : 'Lupa kata sandi'} />

            {status ? (
                <p
                    role="status"
                    className="rounded-lg bg-accent p-3 text-center text-sm text-accent-foreground"
                >
                    Tautan pengaturan ulang kata sandi telah dikirim.
                </p>
            ) : (
                <Form {...email.form()} className="grid gap-4">
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email kantor</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    aria-invalid={Boolean(errors.email)}
                                    autoFocus
                                    required
                                    placeholder="nama@perusahaan.example"
                                />
                                <InputError message={errors.email} />
                            </div>
                            <Button
                                type="submit"
                                disabled={processing}
                                data-test="email-password-reset-link-button"
                            >
                                {processing && <Spinner />}
                                {processing
                                    ? 'Mengirim…'
                                    : 'Kirim tautan reset'}
                            </Button>
                        </>
                    )}
                </Form>
            )}

            <TextLink
                href={login()}
                className="mx-auto inline-flex min-h-11 items-center gap-2 text-sm md:min-h-0"
            >
                <ArrowLeft className="size-4" />
                Kembali ke halaman masuk
            </TextLink>
        </>
    );
}

ForgotPassword.layout = {
    title: 'Lupa kata sandi',
    description:
        'Masukkan email kantor untuk menerima tautan pengaturan ulang.',
};
