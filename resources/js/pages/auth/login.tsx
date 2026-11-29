import { ArrowRight } from 'lucide-react';
import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Masuk" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    aria-invalid={Boolean(errors.email)}
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    placeholder="nama@perusahaan.example"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Kata sandi</Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto inline-flex min-h-11 items-center text-sm md:min-h-0"
                                        >
                                            Lupa sandi?
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    aria-invalid={Boolean(errors.password)}
                                    required
                                    autoComplete="current-password"
                                    placeholder="Kata sandi"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <Label
                                htmlFor="remember"
                                className="flex min-h-11 w-fit cursor-pointer gap-3 md:min-h-6"
                            >
                                <Checkbox id="remember" name="remember" />
                                Ingat saya
                            </Label>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing ? (
                                    <Spinner />
                                ) : (
                                    <ArrowRight className="order-last" />
                                )}
                                {processing ? 'Sedang masuk…' : 'Masuk'}
                            </Button>
                        </div>
                    </>
                )}
            </Form>

            {status && (
                <div
                    role="status"
                    className="rounded-lg bg-accent p-3 text-center text-sm text-accent-foreground"
                >
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Masuk ke Helpdesk',
    description: 'Lanjutkan ke ruang kerja Helpdesk Anda.',
};
