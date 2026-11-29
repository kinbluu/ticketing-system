import { Form, Head, usePage } from '@inertiajs/react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/profile';
import type { Auth } from '@/types';

type PageProps = {
    auth: Auth;
};

export default function Profile() {
    const { auth } = usePage<PageProps>().props;

    return (
        <>
            <Head title="Profil" />

            <section className="grid w-full max-w-[760px] gap-6 rounded-3xl p-5 helpdesk-surface md:p-6">
                <h2 className="text-base leading-6">Informasi profil</h2>

                <Form
                    {...ProfileController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    className="grid gap-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nama lengkap</Label>

                                <Input
                                    id="name"
                                    className="w-full"
                                    defaultValue={auth.user.name}
                                    name="name"
                                    aria-invalid={Boolean(errors.name)}
                                    required
                                    autoComplete="name"
                                    placeholder="Nama lengkap"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.name}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email kantor</Label>

                                <Input
                                    id="email"
                                    type="email"
                                    className="w-full"
                                    defaultValue={auth.user.email}
                                    name="email"
                                    aria-invalid={Boolean(errors.email)}
                                    required
                                    autoComplete="username"
                                    placeholder="Email kantor"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.email}
                                />
                            </div>

                            <div className="flex items-center gap-4">
                                <Button
                                    className="w-full md:w-auto"
                                    disabled={processing}
                                    data-test="update-profile-button"
                                >
                                    {processing
                                        ? 'Menyimpan…'
                                        : 'Simpan perubahan'}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </section>

            <DeleteUser />
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        { title: 'Akun & pengaturan', href: edit() },
        {
            title: 'Profil',
            href: edit(),
        },
    ],
};
